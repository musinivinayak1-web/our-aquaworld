// Domain-accurate aquaculture & biosecurity dataset for OUR AQUAWORLD AQUACULTURE

window.AQUAWORLD_DATA = {
  company: {
    name: 'OUR AQUAWORLD AQUACULTURE',
    phoneDisplay: '+91 9010232073',
    phoneRaw: '919010232073',
    email: 'Ouraquaworldshrimp@gmail.com',
  },

  pcrPathogens: [
    {
      code: 'WSSV',
      fullName: 'White Spot Syndrome Virus',
      assay: 'OIE Nested PCR / TaqMan qPCR',
      threshold: '0.00% / NEGATIVE',
      ctValue: 'Undetected (40 cycles)',
      clearedBy: 'CAA Biosecurity Lab • Unit-A'
    },
    {
      code: 'EHP',
      fullName: 'Enterocytozoon hepatopenaei (Microsporidian)',
      assay: 'SWP-PCR Spore Wall Protein Assay',
      threshold: '0.00% / NEGATIVE',
      ctValue: 'Undetected (40 cycles)',
      clearedBy: 'CAA Biosecurity Lab • Unit-A'
    },
    {
      code: 'IHHNV',
      fullName: 'Infectious Hypodermal & Hematopoietic Necrosis Virus',
      assay: '309F/R Duplex PCR',
      threshold: '0.00% / NEGATIVE',
      ctValue: 'Undetected (40 cycles)',
      clearedBy: 'CAA Biosecurity Lab • Unit-B'
    },
    {
      code: 'TSV',
      fullName: 'Taura Syndrome Virus',
      assay: 'One-Step RT-PCR',
      threshold: '0.00% / NEGATIVE',
      ctValue: 'Undetected (40 cycles)',
      clearedBy: 'CAA Biosecurity Lab • Unit-B'
    },
    {
      code: 'EMS / AHPND',
      fullName: 'Acute Hepatopancreatic Necrosis Disease (PirA/PirB)',
      assay: 'AP4 Nested PCR (Vibrio parahaemolyticus)',
      threshold: '0.00% / NEGATIVE',
      ctValue: 'Undetected (40 cycles)',
      clearedBy: 'Microbiology QA Lab'
    }
  ],

  batches: [
    {
      id: 'AQW-2026-PL12',
      stage: 'PL-12 (10.4 mm Avg)',
      broodstock: 'SIS / Kona Bay SPF Broodstock (Gen-IV)',
      pcrDate: '2026-12-11 • 06:30 IST',
      bodyLength: '10.4 mm (CV < 6.8%)',
      activityScore: '99.2% (Active Phototaxis & Rheotaxis)',
      gutMuscleRatio: '4.3 : 1 (Full Lipid Droplets)',
      salinityReady: '15 ppt (Acclimatable 5–35 ppt)',
      stressSurvival: '98.7% (100 ppm Formalin • 1 hr)',
      dispatchStatus: 'Ready for Cold-Chain Dispatch',
      availableQty: '42 Lakhs PL Available'
    },
    {
      id: 'AQW-2026-PL11',
      stage: 'PL-11 (9.6 mm Avg)',
      broodstock: 'Kona Bay Fast-Growth SPF Line',
      pcrDate: '2026-12-11 • 14:15 IST',
      bodyLength: '9.6 mm (CV < 7.2%)',
      activityScore: '98.9% (Vigorous Swimming Against Current)',
      gutMuscleRatio: '4.1 : 1 (Clean Hepatopancreas)',
      salinityReady: '20 ppt (Acclimatable 5–35 ppt)',
      stressSurvival: '98.4% (Salinity Shock 50% • 2 hr)',
      dispatchStatus: 'Ready for Cold-Chain Dispatch',
      availableQty: '36 Lakhs PL Available'
    },
    {
      id: 'AQW-2026-PL10',
      stage: 'PL-10 (8.9 mm Avg)',
      broodstock: 'High-Survival Biosecure SPF Nucleus',
      pcrDate: '2026-12-12 • 05:45 IST',
      bodyLength: '8.9 mm (CV < 7.5%)',
      activityScore: '99.0% (High Rostral Spine Count 6/2)',
      gutMuscleRatio: '4.2 : 1 (Zero Necrosis)',
      salinityReady: '25 ppt (Acclimatable 5–35 ppt)',
      stressSurvival: '98.5% (100 ppm Formalin • 1 hr)',
      dispatchStatus: 'Final QA Packing Window',
      availableQty: '50 Lakhs PL Available'
    }
  ],

  intensities: {
    semi: {
      id: 'semi',
      label: 'Semi-Intensive',
      density: 30,
      targetAbwGrams: 24,
      expectedSurvival: 0.88,
      note: 'Optimal for coastal earthen ponds with moderate aeration'
    },
    intensive: {
      id: 'intensive',
      label: 'Intensive',
      density: 45,
      targetAbwGrams: 22,
      expectedSurvival: 0.85,
      note: 'Recommended commercial density with paddle-wheel aerators'
    },
    biosecure: {
      id: 'biosecure',
      label: 'High-Biosecurity',
      density: 60,
      targetAbwGrams: 21,
      expectedSurvival: 0.84,
      note: 'HDPE-lined / zero-water-exchange biofloc or RAS ponds'
    }
  }
};
