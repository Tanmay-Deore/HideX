import React from 'react';
import { DataTypesSection } from './DataTypesSection';
import { FinalCtaSection, Footer } from './FinalAndFooter';
import { HeroSection } from './HeroSection';
import { ModesSection } from './ModesSection';
import { PrivacySection } from './PrivacySection';
import { ProblemSection } from './ProblemSection';
import { ProcessSection } from './ProcessSection';
import { ProductDemoSection } from './ProductDemoSection';
import { PurposePreviewSection } from './PurposePreviewSection';

export const LandingPage: React.FC<{ onReplayIntro: () => void }> = ({
  onReplayIntro,
}) => {
  return (
    <main id="main-content">
      <HeroSection />
      <ProblemSection />
      <ProcessSection />
      <ModesSection />
      <PurposePreviewSection />
      <ProductDemoSection />
      <DataTypesSection />
      <PrivacySection />
      <FinalCtaSection />
      <Footer onReplayIntro={onReplayIntro} />
    </main>
  );
};
