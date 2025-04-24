import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/context/ThemeContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Brain, BookOpen, BarChart2, Clock, Trophy, Settings } from 'lucide-react';
import LoadingSpinner from '@/components/LoadingSpinner';
import NoDataMessage from '@/components/NoDataMessage';
import { PsychTest } from '@shared/schema';
import { checkAuthentication } from '@/lib/auth-utils';

export default function PsychTestList() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Fetch user authentication status on component mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await checkAuthentication();
        setUser(userData);
        setIsAdmin(userData?.role === 'admin');
      } catch (error) {
        console.error('Error fetching user:', error);
      }
    };
    
    fetchUser();
  }, []);
  
  const { data: tests, isLoading, error } = useQuery<PsychTest[]>({
    queryKey: ['/api/psychology-tests'],
  });

  const categories = tests 
    ? [...new Set(tests.map(test => test.category))]
    : [];

  const filteredTests = selectedCategory 
    ? tests?.filter(test => test.category === selectedCategory) 
    : tests;

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category === selectedCategory ? null : category);
  };

  const getCategoryIcon = (category: string) => {
    switch(category.toLowerCase()) {
      case 'personality':
        return <Brain className="h-5 w-5" />;
      case 'cognitive':
        return <Brain className="h-5 w-5" />;
      case 'emotional':
        return <BarChart2 className="h-5 w-5" />;
      case 'clinical':
        return <BookOpen className="h-5 w-5" />;
      default:
        return <Brain className="h-5 w-5" />;
    }
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div>{t('Something went wrong')}...</div>;

  return (
    <div className="container mx-auto p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{t('Psychology Tests')}</h1>
            <p className="text-muted-foreground">
              {t('Explore tests to gain insight into your psychological traits and behaviors')}
            </p>
          </div>
          
          {isAdmin && (
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-2 md:mt-0 border-2 border-primary/50"
              asChild
            >
              <Link to="/psychology-tests/admin">
                <Settings className="h-4 w-4 mr-2" />
                {t('Test Admin')}
              </Link>
            </Button>
          )}
        </div>

        {/* Categories filter */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-2">{t('Categories')}</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <Button 
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => handleCategoryClick(category)}
                className="flex items-center gap-1"
              >
                {getCategoryIcon(category)}
                {category}
              </Button>
            ))}
          </div>
        </div>

        <Separator className="my-4" />

        {/* Tests grid */}
        {filteredTests && filteredTests.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTests.map(test => (
              <motion.div
                key={test.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                whileHover={{ scale: 1.02 }}
                className="h-full"
              >
                <Card className="h-full flex flex-col">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <Badge variant="outline" className="mb-2">
                        {getCategoryIcon(test.category)}
                        <span className="ml-1">{test.category}</span>
                      </Badge>
                      <Badge variant="outline">
                        <Clock className="h-3 w-3 mr-1" />
                        {test.timeToComplete} {t('min')}
                      </Badge>
                    </div>
                    <CardTitle className="text-xl">{test.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{test.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <div className="flex items-center text-sm text-muted-foreground mb-2">
                      <Trophy className="h-4 w-4 mr-1" />
                      <span>{test.popularity || 0} {t('completions')}</span>
                    </div>
                    {test.tags && test.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {test.tags.map(tag => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter>
                    <Button asChild className="w-full">
                      <Link to={`/psychology-tests/${test.id}`}>
                        {t('Take Test')}
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <NoDataMessage 
            message={selectedCategory 
              ? t('No tests found in this category') 
              : t('No psychology tests available')
            } 
          />
        )}
      </motion.div>
    </div>
  );
}