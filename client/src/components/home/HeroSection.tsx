import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const HeroSection = () => {
  const { t } = useTranslation();

  return (
    <section className="mb-10 py-8 px-6 bg-gradient-to-r from-primary/20 to-primary/5 rounded-xl border border-primary/10">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-heading font-bold mb-4 text-primary-foreground bg-primary px-4 py-2 inline-block rounded-lg">
          {t("hero.title")}
        </h1>
        <p className="text-lg mb-6 text-primary-foreground bg-primary/80 px-4 py-2 rounded-md">
          {t("hero.subtitle")}
        </p>
        {/* Buttons removed to avoid 404 pages */}
      </div>
    </section>
  );
};

export default HeroSection;
