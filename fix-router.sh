#!/bin/bash

# Find all files with react-router-dom references
files=$(find client/src -type f -name "*.tsx" | xargs grep -l "react-router-dom" | sort)

# Convert each file
for file in $files; do
  echo "Converting $file..."
  
  # Replace imports
  sed -i 's/import { Link } from "react-router-dom";/import { Link } from "wouter";/g' "$file"
  sed -i 's/import { Link, useNavigate } from "react-router-dom";/import { Link, useLocation } from "wouter";/g' "$file"
  sed -i 's/import { Link, useParams } from "react-router-dom";/import { Link, useRoute } from "wouter";/g' "$file"
  sed -i 's/import { useNavigate } from "react-router-dom";/import { useLocation } from "wouter";/g' "$file"
  sed -i 's/import { useParams } from "react-router-dom";/import { useRoute } from "wouter";/g' "$file"
  
  # Replace hooks
  sed -i 's/const navigate = useNavigate();/const [_, navigate] = useLocation();/g' "$file"
  sed -i 's/const { id } = useParams();/const [_, params] = useRoute("\/\*");/g' "$file"
  
  # Replace navigate calls with wouter navigate calls
  sed -i 's/navigate(\([^)]*\))/navigate(\1)/g' "$file"
  
  echo "Converted $file"
done

echo "All files converted. Please check for any remaining issues."