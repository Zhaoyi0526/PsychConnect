import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const HeroSection = () => {
  const { t } = useTranslation();

  return (
    <section className="mb-10 py-8 px-6 bg-gradient-to-r from-purple-100 to-cyan-100 dark:from-purple-900 dark:to-cyan-900 rounded-xl text-foreground">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-heading font-bold mb-4">
          {t("hero.title")}
        </h1>
        <p className="text-lg mb-6">
          {t("hero.subtitle")}
        </p>
        <div className="flex flex-wrap gap-4">
          <Button asChild size="lg">
            <Link to="/register">
              {t("hero.joinButton")}
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/about">
              {t("hero.learnMoreButton")}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
