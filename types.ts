
export interface AnalysisResult {
  matching: {
    pros: string[];
    cons: string[];
    focusTopics: string[];
  };
  optimizedCV: {
    it: string;
    en: string;
  };
  coverLetter: {
    it: string;
    en: string;
  };
  groundingLinks?: {
    title: string;
    uri: string;
  }[];
}

export interface CareerInput {
  cvOriginal: string;
  jobInfo: {
    title: string;
    company: string;
    description: string;
  };
  links: string[];
}
