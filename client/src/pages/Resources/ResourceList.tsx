import ErrorBoundary from "@/components/ErrorBoundary";
import ResourcesTabView from "@/components/resources/ResourcesTabView";
import { useTranslation } from "react-i18next";

const ResourceList = () => {
  const { t } = useTranslation();

  return (
    <ErrorBoundary>
      <div className="mb-6">
        <h1 className="text-3xl font-heading font-bold">{t("resources.title")}</h1>
      </div>
      <ResourcesTabView />
    </ErrorBoundary>
  );
};

export default ResourceList;
