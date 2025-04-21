import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const JoinCTA = () => {
  const { t } = useTranslation();

  return (
    <section className="my-10 py-10 px-6 bg-primary dark:bg-primary rounded-xl text-primary-foreground text-center">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-heading font-bold mb-4">
          {t("joinCTA.title")}
        </h2>
        <p className="text-lg mb-6 bg-white/10 py-2 px-4 rounded-md inline-block font-medium text-white">
          {t("joinCTA.description")}
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Button asChild size="lg" variant="secondary">
            <Link to="/register">
              {t("joinCTA.registerButton")}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-white border-2 text-white bg-primary/80 hover:bg-white hover:text-primary font-semibold">
            <Link to="/about/membership">
              {t("joinCTA.learnMoreButton")}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default JoinCTA;
