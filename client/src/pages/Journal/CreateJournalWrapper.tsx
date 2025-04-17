import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

// Define form schema
const formSchema = z.object({
  title: z.string().min(3, {
    message: "Title must be at least 3 characters",
  }).max(100, {
    message: "Title must not exceed 100 characters",
  }),
  content: z.string().min(10, {
    message: "Content must be at least 10 characters",
  }),
  tags: z.array(z.string()).optional().default([]),
  visibility: z.enum(["public", "private", "followers"])
});

type FormValues = z.infer<typeof formSchema>;

// Mock function to simulate creating a journal
const mockCreateJournal = async (values: FormValues): Promise<{ id: number }> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ id: Math.floor(Math.random() * 1000) + 1 });
    }, 1000);
  });
};

const CreateJournalWrapper = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form with default values
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      tags: [],
      visibility: "public"
    }
  });

  // Handle form submission
  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const journal = await mockCreateJournal(values);
      
      toast({
        title: "Journal created",
        description: "Your journal has been successfully published.",
      });
      
      // Redirect to the journals list
      navigate(`/journals`);
    } catch (error) {
      let message = "Failed to create journal. Please try again.";
      if (error instanceof Error) {
        message = error.message;
      }
      
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-heading">
            {t("journal.newJournal.title")}
          </CardTitle>
          <CardDescription>
            Share your thoughts, research insights, and professional reflections
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("journal.newJournal.titleLabel")}</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={t("journal.newJournal.titlePlaceholder")} 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("journal.newJournal.contentLabel")}</FormLabel>
                    <FormControl>
                      <RichTextEditor
                        id="journal-content"
                        value={field.value}
                        onChange={field.onChange}
                        placeholder={t("journal.newJournal.contentPlaceholder")}
                        minHeight={300}
                        error={form.formState.errors.content?.message}
                        description="Use the formatting tools above to style your journal entry. You can add headings, lists, links, and more."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("journal.newJournal.tagsLabel")}</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={t("journal.newJournal.tagsPlaceholder")} 
                        value={field.value ? field.value.join(", ") : ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value ? value.split(",").map(tag => tag.trim()).filter(Boolean) : []);
                        }}
                      />
                    </FormControl>
                    <FormDescription>
                      Enter tags separated by commas (e.g., cognitive psychology, research, therapy)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="visibility"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("journal.newJournal.visibilityLabel")}</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select visibility" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="public">
                          {t("journal.visibility.public")} - Visible to everyone
                        </SelectItem>
                        <SelectItem value="followers">
                          {t("journal.visibility.followers")} - Only visible to your followers
                        </SelectItem>
                        <SelectItem value="private">
                          {t("journal.visibility.private")} - Only visible to you
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex justify-end space-x-2">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/journals")}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? t("journal.newJournal.submitting") : t("journal.newJournal.submitButton")}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateJournalWrapper;