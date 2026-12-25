// Who runs ShqipOps. The legal pages take these values, and show a draft notice until all of them are filled in.
export const OPERATOR = {
  legalName: '',
  address: '',
  email: '',
  // Country whose law applies to the terms, in both languages.
  governingLaw: { en: '', sq: '' },
};

export const operatorComplete = !!(OPERATOR.legalName && OPERATOR.address && OPERATOR.email && OPERATOR.governingLaw.en && OPERATOR.governingLaw.sq);
