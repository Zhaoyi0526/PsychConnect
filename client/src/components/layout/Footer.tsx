import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { BrainCog } from "lucide-react";
import { 
  FaTwitter, 
  FaLinkedinIn, 
  FaWeixin,
  FaWeibo 
} from "react-icons/fa";
import LanguageSelector from "@/components/ui/language-selector";

interface FooterLink {
  label: string;
  href: string; // Keep href in the interface, but use as "to" prop in Link components
}

const Footer = () => {
  const { t } = useTranslation();

  const contentLinks: FooterLink[] = [
    { label: t("footer.content.journals"), href: "/journals" },
    { label: t("footer.content.questions"), href: "/qa" },
    { label: t("footer.content.articles"), href: "/articles" },
    { label: t("footer.content.communities"), href: "/communities" },
    { label: t("footer.content.resources"), href: "/resources" },
  ];

  const communityLinks: FooterLink[] = [
    { label: t("footer.community.members"), href: "/members" },
    { label: t("footer.community.guidelines"), href: "/guidelines" },
    { label: t("footer.community.certification"), href: "/certification" },
    { label: t("footer.community.events"), href: "/events" },
    { label: t("footer.community.support"), href: "/support" },
  ];

  const aboutLinks: FooterLink[] = [
    { label: t("footer.about.mission"), href: "/about/mission" },
    { label: t("footer.about.team"), href: "/about/team" },
    { label: t("footer.about.contact"), href: "/contact" },
    { label: t("footer.about.privacy"), href: "/privacy" },
    { label: t("footer.about.terms"), href: "/terms" },
  ];

  return (
    <footer className="bg-card dark:bg-card border-t border-border pt-10 pb-6">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              {/* Desktop/Large Logo */}
              <img 
                src="/logos/website-logo.png" 
                alt="Mindelix Logo" 
                className="hidden lg:block h-12 w-auto" 
              />
              {/* Tablet Logo */}
              <img 
                src="/logos/tablet-logo.png" 
                alt="Mindelix Logo" 
                className="hidden md:block lg:hidden h-10 w-auto" 
              />
              {/* Mobile Logo */}
              <img 
                src="/logos/mobile-logo.png" 
                alt="Mindelix Logo" 
                className="block md:hidden h-9 w-auto" 
              />
            </div>
            <p className="text-muted-foreground mb-4">
              {t("footer.description")}
            </p>
            <div className="flex space-x-4">
              <a 
                href="https://twitter.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary"
                aria-label="Twitter"
              >
                <FaTwitter className="h-5 w-5" />
              </a>
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary"
                aria-label="LinkedIn"
              >
                <FaLinkedinIn className="h-5 w-5" />
              </a>
              <a 
                href="https://wechat.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary"
                aria-label="WeChat"
              >
                <FaWeixin className="h-5 w-5" />
              </a>
              <a 
                href="https://weibo.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary"
                aria-label="Weibo"
              >
                <FaWeibo className="h-5 w-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              {t("footer.contentTitle")}
            </h3>
            <ul className="space-y-2">
              {contentLinks.map((link, index) => (
                <li key={index}>
                  <Link to={link.href} className="text-muted-foreground hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              {t("footer.communityTitle")}
            </h3>
            <ul className="space-y-2">
              {communityLinks.map((link, index) => (
                <li key={index}>
                  <Link to={link.href} className="text-muted-foreground hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              {t("footer.aboutTitle")}
            </h3>
            <ul className="space-y-2">
              {aboutLinks.map((link, index) => (
                <li key={index}>
                  <Link to={link.href} className="text-muted-foreground hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        <div className="pt-8 mt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} {t("footer.copyright")}
          </p>
          <div className="mt-4 sm:mt-0 flex space-x-6">
            <div className="flex items-center space-x-2">
              <span className="text-muted-foreground text-sm">{t("footer.language")}:</span>
              <LanguageSelector />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
