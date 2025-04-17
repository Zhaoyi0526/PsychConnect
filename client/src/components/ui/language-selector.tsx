import { useLanguage } from "@/context/LanguageContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Languages } from "lucide-react";

interface Language {
  code: string;
  name: string;
  nativeName: string;
}

const LanguageSelector = () => {
  // Add error handling for language context
  let language = "en";
  let changeLanguage = (_: string) => {};
  
  try {
    const langContext = useLanguage();
    language = langContext.language;
    changeLanguage = langContext.changeLanguage;
  } catch (error) {
    console.error("Language context error:", error);
  }
  
  const languages: Language[] = [
    { code: "en", name: "English", nativeName: "English" },
    { code: "zh", name: "Chinese", nativeName: "中文" },
    { code: "fr", name: "French", nativeName: "Français" },
    { code: "es", name: "Spanish", nativeName: "Español" },
    { code: "de", name: "German", nativeName: "Deutsch" },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Select language">
          <Languages className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            className={lang.code === language ? "bg-muted font-medium" : ""}
            onClick={() => changeLanguage(lang.code)}
          >
            <span>{lang.nativeName}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageSelector;
