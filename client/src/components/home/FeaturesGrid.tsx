import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import {
  BookOpen,
  HelpCircle,
  Users,
  FileText,
  BookMarked,
  BadgeCheck,
  ChevronRight
} from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
  linkText: string;
  linkHref: string;
}

const FeaturesGrid = () => {
  const { t } = useTranslation();

  const features: Feature[] = [
    {
      icon: <BookOpen className="h-6 w-6" />,
      title: t("features.journal.title"),
      description: t("features.journal.description"),
      linkText: t("features.journal.link"),
      linkHref: "/journals",
    },
    {
      icon: <HelpCircle className="h-6 w-6" />,
      title: t("features.qa.title"),
      description: t("features.qa.description"),
      linkText: t("features.qa.link"),
      linkHref: "/qa",
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: t("features.community.title"),
      description: t("features.community.description"),
      linkText: t("features.community.link"),
      linkHref: "/communities",
    },
    {
      icon: <FileText className="h-6 w-6" />,
      title: t("features.articles.title"),
      description: t("features.articles.description"),
      linkText: t("features.articles.link"),
      linkHref: "/articles",
    },
    {
      icon: <BookMarked className="h-6 w-6" />,
      title: t("features.resources.title"),
      description: t("features.resources.description"),
      linkText: t("features.resources.link"),
      linkHref: "/resources",
    },
    {
      icon: <BadgeCheck className="h-6 w-6" />,
      title: t("features.certification.title"),
      description: t("features.certification.description"),
      linkText: t("features.certification.link"),
      linkHref: "/certification",
    },
  ];

  return (
    <section className="mb-12">
      <h2 className="text-2xl font-heading font-semibold mb-6">
        {t("features.title")}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature, index) => (
          <Card key={index} className="overflow-hidden hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
                {feature.icon}
              </div>
              <h3 className="text-xl font-heading font-medium mb-2">
                {feature.title}
              </h3>
              <p className="text-muted-foreground">
                {feature.description}
              </p>
            </CardContent>
            <CardFooter className="p-0 bg-muted border-t">
              <Link href={feature.linkHref} className="w-full">
                <a className="inline-flex items-center px-6 py-4 text-primary hover:text-primary/80">
                  {feature.linkText}
                  <ChevronRight className="ml-1 h-4 w-4" />
                </a>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
};

export default FeaturesGrid;
