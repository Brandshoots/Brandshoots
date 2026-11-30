import React from 'react';
import { FinalCtaSection, FinalCtaSectionProps } from '../cta/FinalCtaSection';

export interface AboutFooterProps extends FinalCtaSectionProps {}

export const AboutFooter: React.FC<AboutFooterProps> = (props) => {
  return <FinalCtaSection {...props} />;
};

export default AboutFooter;
