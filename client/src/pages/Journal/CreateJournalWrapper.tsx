import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { apiRequest } from "@/lib/queryClient";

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

const CreateJournalWrapper = () => {
  const { t } = useTranslation();
  const [_, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

  // Set up mutation for creating a journal
  const createJournalMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const res = await apiRequest("POST", "/api/journals", values);
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/journals'] });
      toast({
        title: "Journal created",
        description: "Your journal has been successfully published.",
      });
      // Redirect to the journals list
      navigate(`/journals`);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create journal. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Handle form submission
  const onSubmit = (values: FormValues) => {
    createJournalMutation.mutate(values);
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
            <form onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit(onSubmit)(e);
            }} className="space-y-6">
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
                  <FormItem className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                    <FormLabel className="text-black font-medium">{t("journal.newJournal.contentLabel")}</FormLabel>
                    <FormControl>
                      <RichTextEditor
                        id="journal-content"
                        value={field.value}
                        onChange={field.onChange}
                        placeholder={t("journal.newJournal.contentPlaceholder")}
                        minHeight={300}
                        error={form.formState.errors.content?.message}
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
                        defaultValue={field.value ? field.value.join(", ") : ""}
                        onBlur={(e) => {
                          const value = e.target.value;
                          const tags = value.split(/,\s*/).map(tag => tag.trim()).filter(Boolean);
                          field.onChange(tags);
                        }}
                        // Prevent form submission on enter
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                          }
                          // Handle comma keypress to add tags but don't update state immediately
                          if (e.key === ',') {
                            e.stopPropagation(); // Don't disrupt editing
                          }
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
                        <SelectTrigger className="border-2 border-primary/50 shadow-sm">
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
                  className="border-2 border-primary/50 shadow-sm hover:border-primary"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createJournalMutation.isPending}
                  className="bg-primary shadow-md hover:shadow-lg hover:bg-primary/90"
                >
                  {createJournalMutation.isPending ? t("journal.newJournal.submitting") : t("journal.newJournal.submitButton")}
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