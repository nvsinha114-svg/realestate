package com.navneet.realestate;

import com.navneet.realestate.dto.*;
import com.navneet.realestate.model.Listing;
import com.navneet.realestate.repository.ListingRepository;
import com.navneet.realestate.service.AiService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AiServiceTest {

    @Mock
    private ListingRepository listingRepository;

    @InjectMocks
    private AiService aiService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testInvestmentAnalysisCalculations() {
        Listing listing = new Listing();
        listing.setId(10L);
        listing.setName("Green Valley Villa");
        listing.setPrice(500000.0);
        listing.setBedrooms(3);
        listing.setBathrooms(2);
        listing.setAddress("456 Ridge Road");

        when(listingRepository.findById(10L)).thenReturn(Optional.of(listing));

        AiInvestmentAnalysisRequestDto request = new AiInvestmentAnalysisRequestDto();
        request.setListingId(10L);
        request.setEstimatedMonthlyRent(2500.0);
        request.setSquareFootage(2000.0);
        request.setAnnualOperatingExpenses(5000.0);

        AiInvestmentAnalysisResponseDto response = aiService.analyzeInvestment(request);

        assertNotNull(response);
        assertEquals(500000.0, response.getPrice());
        assertEquals(2500.0, response.getEstimatedMonthlyRent());
        assertEquals(6.00, response.getRentalYield());
        assertEquals(250.00, response.getPricePerSqFt());
        assertEquals(5.00, response.getEstimatedRoi());
        assertEquals("Hold", response.getInvestmentRating());
        assertTrue(response.getDisclaimer().contains("AI-Assisted Investment Analysis"));
    }

    @Test
    void testGenerateDescriptionFallback() {
        AiDescriptionRequestDto request = new AiDescriptionRequestDto();
        request.setName("Cozy Apartment");
        request.setAddress("789 Maple St");
        request.setPrice(150000.0);
        request.setBedrooms(1);
        request.setBathrooms(1);
        request.setFurnished(true);
        request.setParking(false);

        AiDescriptionResponseDto response = aiService.generateDescription(request);

        assertNotNull(response);
        assertNotNull(response.getGeneratedDescription());
        assertEquals("Cozy 1 Bed Residence in Cozy Apartment", response.getSuggestedTitle());
        assertTrue(response.getHighlightFeatures().contains("Furnished"));
    }

    @Test
    void testAnalyzeDocumentFallback() {
        AiDocumentAnalysisRequestDto request = new AiDocumentAnalysisRequestDto();
        request.setDocumentType("Lease Agreement");
        request.setDocumentText("This lease agreement is made on this day...");

        AiDocumentAnalysisResponseDto response = aiService.analyzeDocument(request);

        assertNotNull(response);
        assertTrue(response.getDisclaimer().contains("Final verification by Admin/Registrar"));
        assertTrue(response.getVerificationRequired().contains("Verify signatures"));
    }
}
