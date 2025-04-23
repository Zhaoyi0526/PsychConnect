import { useState, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Label } from "@/components/ui/label";
import { EditorToolbar } from '@/components/ui/editor-toolbar';

interface RichTextEditorProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  description?: string;
  placeholder?: string;
  error?: string;
  minHeight?: number;
  maxHeight?: number;
}

const modules = {
  toolbar: false, // Disable the default toolbar, we'll use our custom one
};

const formats = [
  'header',
  'bold', 'italic', 'underline', 'strike',
  'color', 'background',
  'list', 'bullet',
  'indent',
  'align',
  'link', 'image',
  'blockquote', 'code-block',
];

export function RichTextEditor({
  id = 'rich-text-editor',
  label,
  value,
  onChange,
  description,
  placeholder = "Write your content here...",
  error,
  minHeight = 200,
  maxHeight = 500
}: RichTextEditorProps) {
  const [editorContent, setEditorContent] = useState(value || '');

  // Update internal state when external value changes
  useEffect(() => {
    setEditorContent(value);
  }, [value]);

  // Handle content change and call the external onChange 
  const handleChange = (content: string) => {
    // Save current scroll position before updating content
    const editorElement = document.querySelector('.ql-editor');
    const scrollPosition = editorElement?.scrollTop || 0;
    
    setEditorContent(content);
    onChange(content);
    
    // Restore scroll position after state update
    setTimeout(() => {
      if (editorElement) {
        editorElement.scrollTop = scrollPosition;
      }
    }, 0);
  };

  // Add event listeners to maintain scroll position when pasting content
  useEffect(() => {
    const handlePasteCapture = (e: Event) => {
      // Get the editor element
      const editorElement = document.querySelector('.ql-editor');
      if (!editorElement) return;
      
      // Save the current scroll position to a data attribute
      const scrollPosition = editorElement.scrollTop;
      editorElement.setAttribute('data-scroll-position', scrollPosition.toString());
      
      // After paste operation, restore the scroll position
      setTimeout(() => {
        const savedPosition = parseInt(editorElement.getAttribute('data-scroll-position') || '0', 10);
        editorElement.scrollTop = savedPosition;
      }, 10);
    };
    
    // Listen for paste events on the editor
    const editorContainer = document.querySelector('.ql-container');
    if (editorContainer) {
      editorContainer.addEventListener('paste', handlePasteCapture, true);
    }
    
    return () => {
      if (editorContainer) {
        editorContainer.removeEventListener('paste', handlePasteCapture, true);
      }
    };
  }, []);

  return (
    <div className="space-y-2">
      {label && <Label htmlFor={id}>{label}</Label>}
      
      {/* Custom toolbar using Dock component */}
      <EditorToolbar editorId={id} />
      
      <div 
        className={`relative border rounded-md ${
          error ? 'border-destructive' : 'border-input'
        }`}
      >
        <ReactQuill
          id={id}
          theme="snow"
          modules={modules}
          formats={formats}
          value={editorContent}
          onChange={handleChange}
          placeholder={placeholder}
          style={{ 
            minHeight: `${minHeight}px`, 
            maxHeight: `${maxHeight}px` 
          }}
          className="rounded-md focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          preserveWhitespace={true}
        />
      </div>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}

// Additional CSS styles are in index.css

export default RichTextEditor;