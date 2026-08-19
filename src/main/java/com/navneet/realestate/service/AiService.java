package com.navneet.realestate.service;

import com.navneet.realestate.dto.*;
import com.navneet.realestate.model.Listing;
import com.navneet.realestate.repository.ListingRepository;
import org.springframework.ai.chat.ChatClient;
import org.springframework.ai.chat.ChatResponse;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.parser.BeanOutputParser;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AiService {

    @Autowired(required = false)
    private ChatClient chatClient;

    @Autowired
    private ListingRepository listingRepository;

    @Value("${spring.ai.openai.api-key:default-key-not-set}")
    private String apiKey;

    private boolean isApiKeyMissing() {
        return apiKey == null || apiKey.trim().isEmpty() || apiKey.equalsIgnoreCase("default-key-not-set");
    }

    // Improved JSON Extractor to handle ```json wrappers and surrounding text
    private String cleanJsonContent(String content) {
        if (content == null) return "{}";
        String trimmed = content.trim();

        if (trimmed.contains("```json")) {
            int start = trimmed.indexOf("```json") + 7;
            int end = trimmed.lastIndexOf("```");
            if (end > start) {
                trimmed = trimmed.substring(start, end).trim();
            }
        } else if (trimmed.contains("```")) {
            int start = trimmed.indexOf("```") + 3;
            int end = trimmed.lastIndexOf("```");
            if (end > start) {
                trimmed = trimmed.substring(start, end).trim();
            }
        }

        int firstBrace = trimmed.indexOf("{");
        int lastBrace = trimmed.lastIndexOf("}");
        if (firstBrace != -1 && lastBrace != -1 && lastBrace > firstBrace) {
            return trimmed.substring(firstBrace, lastBrace + 1);
        }

        return trimmed;
    }

    public AiDescriptionResponseDto generateDescription(AiDescriptionRequestDto request) {
        Listing listing = null;
        if (request.getListingId() != null) {
            listing = listingRepository.findById(request.getListingId()).orElse(null);
        }

        if (listing == null) {
            listing = new Listing();
            if (request.getName() != null) listing.setName(request.getName());
            if (request.getAddress() != null) listing.setAddress(request.getAddress());
            if (request.getPrice() != null) listing.setPrice(request.getPrice());
            if (request.getBedrooms() != null) listing.setBedrooms(request.getBedrooms());
            if (request.getBathrooms() != null) listing.setBathrooms(request.getBathrooms());
            if (request.getFurnished() != null) listing.setFurnished(request.getFurnished());
            if (request.getParking() != null) listing.setParking(request.getParking());
        }

        if (isApiKeyMissing() || chatClient == null) {
            return getFallbackDescription(listing);
        }

        try {
            BeanOutputParser<AiDescriptionResponseDto> parser = new BeanOutputParser<>(AiDescriptionResponseDto.class);
            String format = parser.getFormat();

            String userPrompt = String.format(
                    "Generate a professional real estate property description and marketing details for this property:\n" +
                            "Name: %s\n" +
                            "Address: %s\n" +
                            "Price: $%.2f\n" +
                            "Bedrooms: %d\n" +
                            "Bathrooms: %d\n" +
                            "Furnished: %b\n" +
                            "Parking: %b\n\n" +
                            "Output strictly in JSON format without extra text:\n%s",
                    listing.getName(), listing.getAddress(), listing.getPrice(),
                    listing.getBedrooms(), listing.getBathrooms(), listing.getFurnished(), listing.getParking(),
                    format
            );

            Prompt prompt = new Prompt(userPrompt);
            ChatResponse response = chatClient.call(prompt);
            String content = cleanJsonContent(response.getResult().getOutput().getContent());
            return parser.parse(content);
        } catch (Exception e) {
            e.printStackTrace();
            return getFallbackDescription(listing);
        }
    }

    public AiDocumentAnalysisResponseDto analyzeDocument(AiDocumentAnalysisRequestDto request) {
        if (isApiKeyMissing() || chatClient == null) {
            return getFallbackDocumentAnalysis(request);
        }

        try {
            BeanOutputParser<AiDocumentAnalysisResponseDto> parser = new BeanOutputParser<>(AiDocumentAnalysisResponseDto.class);
            String format = parser.getFormat();

            String userPrompt = String.format(
                    "Perform an AI-assisted analysis of the following real estate document of type '%s'.\n" +
                            "Identify the summary, key findings, potential risks, and verification required.\n" +
                            "Note: The output must strictly include a disclaimer stating that final verification must remain with the Admin or Registrar, and AI is not a final legal authority.\n\n" +
                            "Document Text:\n%s\n\n" +
                            "Output strictly in JSON format without extra text:\n%s",
                    request.getDocumentType(), request.getDocumentText(),
                    format
            );

            Prompt prompt = new Prompt(userPrompt);
            ChatResponse response = chatClient.call(prompt);
            String content = cleanJsonContent(response.getResult().getOutput().getContent());
            AiDocumentAnalysisResponseDto result = parser.parse(content);
            result.setDisclaimer("AI-assisted analysis — Final verification by Admin/Registrar.");
            return result;
        } catch (Exception e) {
            e.printStackTrace();
            return getFallbackDocumentAnalysis(request);
        }
    }

    public AiInvestmentAnalysisResponseDto analyzeInvestment(AiInvestmentAnalysisRequestDto request) {
        Listing listing = listingRepository.findById(request.getListingId())
                .orElseThrow(() -> new RuntimeException("Listing not found for ID: " + request.getListingId()));

        double price = listing.getPrice();
        double rent = request.getEstimatedMonthlyRent() != null ? request.getEstimatedMonthlyRent() : (price * 0.05 / 12);
        double sqft = request.getSquareFootage() != null && request.getSquareFootage() > 0 ? request.getSquareFootage() : (listing.getBedrooms() * 300.0 + listing.getBathrooms() * 150.0 + 200.0);
        double expenses = request.getAnnualOperatingExpenses() != null ? request.getAnnualOperatingExpenses() : (price * 0.01);

        double rentalYield = price > 0 ? ((rent * 12.0) / price) * 100.0 : 0.0;
        double pricePerSqFt = sqft > 0 ? (price / sqft) : 0.0;
        double estimatedRoi = price > 0 ? (((rent * 12.0) - expenses) / price) * 100.0 : 0.0;

        rentalYield = Math.round(rentalYield * 100.0) / 100.0;
        pricePerSqFt = Math.round(pricePerSqFt * 100.0) / 100.0;
        estimatedRoi = Math.round(estimatedRoi * 100.0) / 100.0;

        if (isApiKeyMissing() || chatClient == null) {
            return getFallbackInvestmentAnalysis(price, rent, rentalYield, pricePerSqFt, estimatedRoi);
        }

        try {
            BeanOutputParser<AiInvestmentAnalysisResponseDto> parser = new BeanOutputParser<>(AiInvestmentAnalysisResponseDto.class);
            String format = parser.getFormat();

            String userPrompt = String.format(
                    "Perform an investment analysis for the property:\n" +
                            "Name: %s\n" +
                            "Price: $%.2f\n" +
                            "Beds: %d, Baths: %d\n" +
                            "Address: %s\n\n" +
                            "Deterministic metrics:\n" +
                            "- Purchase Price: $%.2f\n" +
                            "- Estimated Monthly Rent: $%.2f\n" +
                            "- Rental Yield: %.2f%%\n" +
                            "- Price per Sq Ft: $%.2f\n" +
                            "- Estimated ROI: %.2f%%\n\n" +
                            "Provide rating (Buy, Hold, Sell), analysis, pros, and cons in JSON format:\n%s",
                    listing.getName(), price, listing.getBedrooms(), listing.getBathrooms(), listing.getAddress(),
                    price, rent, rentalYield, pricePerSqFt, estimatedRoi, format
            );

            Prompt prompt = new Prompt(userPrompt);
            ChatResponse response = chatClient.call(prompt);
            String content = cleanJsonContent(response.getResult().getOutput().getContent());
            AiInvestmentAnalysisResponseDto result = parser.parse(content);
            result.setPrice(price);
            result.setEstimatedMonthlyRent(rent);
            result.setRentalYield(rentalYield);
            result.setPricePerSqFt(pricePerSqFt);
            result.setEstimatedRoi(estimatedRoi);
            result.setDisclaimer("AI-Assisted Investment Analysis — Not Financial Advice");
            return result;
        } catch (Exception e) {
            e.printStackTrace();
            return getFallbackInvestmentAnalysis(price, rent, rentalYield, pricePerSqFt, estimatedRoi);
        }
    }

    public AiPropertyComparisonResponseDto compareProperties(AiPropertyComparisonRequestDto request) {
        List<Listing> listings = new ArrayList<>();
        if (request.getListingIds() != null) {
            for (Long id : request.getListingIds()) {
                listingRepository.findById(id).ifPresent(listings::add);
            }
        }

        if (listings.isEmpty()) {
            throw new RuntimeException("No listings found for comparison.");
        }

        if (isApiKeyMissing() || chatClient == null) {
            return getFallbackComparison(listings);
        }

        try {
            BeanOutputParser<AiPropertyComparisonResponseDto> parser = new BeanOutputParser<>(AiPropertyComparisonResponseDto.class);
            String format = parser.getFormat();

            StringBuilder sb = new StringBuilder("Compare the following listings:\n");
            for (Listing listing : listings) {
                sb.append(String.format("ID: %d, Name: %s, Price: $%.2f, Beds: %d, Baths: %d, Address: %s, Furnished: %b, Parking: %b\n",
                        listing.getId(), listing.getName(), listing.getPrice(), listing.getBedrooms(), listing.getBathrooms(),
                        listing.getAddress(), listing.getFurnished(), listing.getParking()));
            }

            String userPrompt = sb.toString() + "\n" +
                    "Provide comparison summary, best value property ID, reason, and comparison table strictly in JSON format:\n" + format;

            Prompt prompt = new Prompt(userPrompt);
            ChatResponse response = chatClient.call(prompt);
            String content = cleanJsonContent(response.getResult().getOutput().getContent());
            return parser.parse(content);
        } catch (Exception e) {
            e.printStackTrace();
            return getFallbackComparison(listings);
        }
    }

    public AiChatResponseDto chat(AiChatRequestDto request) {
        List<Listing> contextListings = new ArrayList<>();

        if (request.getContextListingIds() != null) {
            for (Long id : request.getContextListingIds()) {
                listingRepository.findById(id).ifPresent(contextListings::add);
            }
        }

        System.out.println("========== AI DEBUG ==========");
        System.out.println("API KEY PRESENT: " + !isApiKeyMissing());
        System.out.println("CHAT CLIENT: " + chatClient);
        System.out.println("==============================");

        if (isApiKeyMissing() || chatClient == null) {
            System.out.println("AI is running in OFFLINE MODE");
            return getFallbackChat(request.getMessage(), contextListings);
        }

        try {
            BeanOutputParser<AiChatResponseDto> parser = new BeanOutputParser<>(AiChatResponseDto.class);
            String format = parser.getFormat();

            StringBuilder contextBuilder = new StringBuilder();
            if (!contextListings.isEmpty()) {
                contextBuilder.append("User is viewing the following context properties:\n");
                for (Listing listing : contextListings) {
                    contextBuilder.append(
                            String.format("- ID: %d, Name: %s, Price: $%.2f, Location: %s, Beds: %d, Baths: %d\n",
                                    listing.getId(), listing.getName(), listing.getPrice(),
                                    listing.getAddress(), listing.getBedrooms(), listing.getBathrooms())
                    );
                }
            }

            String userPrompt = String.format(
                    "You are an expert real estate AI assistant. Answer the user's query.\n" +
                            "Context information:\n%s\n" +
                            "User query: %s\n\n" +
                            "Respond ONLY with a valid JSON object matching this schema without extra conversation:\n%s",
                    contextBuilder.toString(), request.getMessage(), format
            );

            Prompt prompt = new Prompt(userPrompt);

            System.out.println("Sending request to AI...");
            ChatResponse response = chatClient.call(prompt);
            System.out.println("AI response received.");

            String rawContent = response.getResult().getOutput().getContent();
            String cleanedContent = cleanJsonContent(rawContent);

            try {
                return parser.parse(cleanedContent);
            } catch (Exception parseException) {
                // If LLM returned valid plain text instead of strict JSON, use it instead of falling back to offline mode
                System.out.println("Warning: BeanOutputParser failed. Returning raw content in DTO.");
                return new AiChatResponseDto(
                        rawContent.replaceAll("```json|```", "").trim(),
                        List.of("Search other properties", "Compare rental yields", "View details")
                );
            }

        } catch (Exception e) {
            System.out.println("========== AI ERROR ==========");
            e.printStackTrace();
            System.out.println("==============================");
            return getFallbackChat(request.getMessage(), contextListings);
        }
    }

    // --- FALLBACK BUILDERS ---

    private AiDescriptionResponseDto getFallbackDescription(Listing listing) {
        return new AiDescriptionResponseDto(
                String.format("A charming %d-bedroom, %d-bathroom home situated at %s. This property offers %s furnished layout with %s parking space.",
                        listing.getBedrooms(), listing.getBathrooms(), listing.getAddress(),
                        listing.getFurnished() ? "a fully" : "an un-", listing.getParking() ? "dedicated" : "no"),
                String.format("Cozy %d Bed Residence in %s", listing.getBedrooms(), listing.getName()),
                List.of("Bedrooms: " + listing.getBedrooms(), "Bathrooms: " + listing.getBathrooms(),
                        listing.getFurnished() ? "Furnished" : "Not furnished", listing.getParking() ? "Parking available" : "No parking")
        );
    }

    private AiDocumentAnalysisResponseDto getFallbackDocumentAnalysis(AiDocumentAnalysisRequestDto request) {
        return new AiDocumentAnalysisResponseDto(
                "Offline AI-assisted analysis: The document review is simulated since the AI service is unavailable.",
                List.of("Document type categorized as " + request.getDocumentType()),
                List.of("Automatic risk scan not completed"),
                List.of("Verify signatures", "Validate ownership records manually against county/registry databases")
        );
    }

    private AiInvestmentAnalysisResponseDto getFallbackInvestmentAnalysis(double price, double rent, double rentalYield, double pricePerSqFt, double estimatedRoi) {
        String rating = estimatedRoi > 6.0 ? "Buy" : (estimatedRoi > 3.0 ? "Hold" : "Sell");
        return new AiInvestmentAnalysisResponseDto(
                price, rent, rentalYield, pricePerSqFt, estimatedRoi, rating,
                String.format("AI-assisted analysis fallback: Based on deterministic calculations, this property has an estimated ROI of %.2f%% and a rental yield of %.2f%%. It is rated as '%s' based on these heuristics.", estimatedRoi, rentalYield, rating),
                List.of("Low price per square foot: $" + pricePerSqFt, "Positive cash flow potential"),
                List.of("Yield relies on estimated occupancy rates", "High maintenance expense risks")
        );
    }

    private AiPropertyComparisonResponseDto getFallbackComparison(List<Listing> listings) {
        Map<String, Map<String, String>> metricComparisonTable = new HashMap<>();
        Long bestValueId = null;
        double bestScore = Double.MAX_VALUE;

        for (Listing listing : listings) {
            Map<String, String> details = new HashMap<>();
            details.put("Price", "$" + listing.getPrice());
            details.put("Beds/Baths", listing.getBedrooms() + "/" + listing.getBathrooms());
            details.put("Furnished", listing.getFurnished().toString());
            details.put("Parking", listing.getParking().toString());
            metricComparisonTable.put(listing.getName(), details);

            double score = listing.getPrice() / (listing.getBedrooms() + 0.5 * listing.getBathrooms() + 1.0);
            if (score < bestScore) {
                bestScore = score;
                bestValueId = listing.getId();
            }
        }

        return new AiPropertyComparisonResponseDto(
                String.format("Fallback comparison of %d properties. Details include pricing and bedroom/bathroom configurations.", listings.size()),
                metricComparisonTable,
                bestValueId,
                "Recommended based on the lowest price-to-accommodation ratio."
        );
    }

    private AiChatResponseDto getFallbackChat(String userMessage, List<Listing> contextListings) {
        StringBuilder sb = new StringBuilder();
        sb.append("Hi there! I'm your Real Estate Assistant (Running in Offline Mode). ");
        if (!contextListings.isEmpty()) {
            sb.append("Regarding the property '").append(contextListings.get(0).getName()).append("' at ").append(contextListings.get(0).getAddress()).append(": ");
        }
        sb.append("You asked: '").append(userMessage).append("'. I cannot reach OpenAI right now, but feel free to explore listings in the application.");

        return new AiChatResponseDto(
                sb.toString(),
                List.of("Search for other listings", "View profile info")
        );
    }
}