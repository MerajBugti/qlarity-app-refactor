export type Q = {
  id: number;
  stem: string;
  options: string[];
  correct: number;
  explanation: string;
  discipline: "OBGYN" | "Medicine" | "Surgery" | "Pediatrics" | "Psych";
  tags?: string[];
};

export const questions: Q[] = [
  {
    id: 1,
    discipline: "OBGYN",
    tags: ["HIV","Pap","HPV vaccine"],
    stem: "A 23-year-old woman is newly diagnosed with HIV (CD4 350). She has never had cervical screening. Best next step?",
    options: [
      "Begin HPV vaccination, and initiate Pap cytology now with annual screening",
      "Begin HPV vaccination, but delay Pap cytology until age 25",
      "Do not vaccinate due to age; begin Pap cytology now every 3 years",
      "Begin Pap cytology now with HPV co-testing every 5 years",
      "No screening is needed if she is vaccinated"
    ],
    correct: 0,
    explanation: "HIV+ women: start Pap at diagnosis regardless of age; annual until 3 normals, then q3 yrs. Vaccination is indicated and does not replace screening."
  },
  {
    id: 2,
    discipline: "OBGYN",
    tags: ["HSIL","LEEP","CIN3","Margins"],
    stem: "A 34-year-old has HSIL on Pap. LEEP shows CIN3 with positive margins. Next best step?",
    options: [
      "HPV/Pap co-testing in 12 months",
      "Repeat excisional procedure",
      "Immediate hysterectomy in all cases",
      "Endometrial biopsy and ECC",
      "Chemoradiation"
    ],
    correct: 1,
    explanation: "CIN3 with positive margins â†’ repeat excision. Hysterectomy for recurrence/no future fertility. Surveillance for negative margins."
  }
];
