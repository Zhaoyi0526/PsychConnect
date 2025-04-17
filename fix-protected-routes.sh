#!/bin/bash

# Files to modify
app_file="client/src/App.tsx"

# Paths to update
paths=(
  "/qa/ask"
  "/articles/create"
  "/communities/create"
  "/resources/add"
  "/settings"
)

# Components to use
components=(
  "AskQuestion"
  "CreateArticle"
  "CreateCommunity"
  "CreateResource"
  "SettingsPage"
)

# Loop through paths and fix each one
for i in "${!paths[@]}"; do
  path="${paths[$i]}"
  component="${components[$i]}"
  
  # Old string pattern
  old_str="<ProtectedRoute path=\"$path\" component={$component} />"
  
  # New string with proper MainLayout
  new_str="<Route path=\"$path\">\\
          <MainLayout>\\
            <ProtectedRoute path=\"$path\" component={$component} />\\
          </MainLayout>\\
        </Route>"
  
  # Replace in file
  sed -i "s|$old_str|$new_str|g" "$app_file"
  
  echo "Fixed ProtectedRoute for $path"
done

echo "All ProtectedRoutes fixed!"
