import ErrorBoundary from "@/components/ErrorBoundary";
import ResourcesTabView from "@/components/resources/ResourcesTabView";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

const ResourceList = () => {
  const { t } = useTranslation();

  return (
    <ErrorBoundary>
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-heading font-bold">{t("resources.title")}</h1>
        <Button asChild>
          <Link href="/resources/add">
            <Plus className="mr-2 h-4 w-4" />
            {t("resources.addButton")}
          </Link>
        </Button>
      </div>
      <ResourcesTabView />
    </ErrorBoundary>
  );
};

export default ResourceList;
