import { useState, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Label } from "@/components/ui/label";

// Import the CSS directly since we're importing the component from node_modules
// The CSS needs to be properly managed with Tailwind's built-in classes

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
  toolbar: [
    [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'color': [] }, { 'background': [] }],
    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
    [{ 'indent': '-1' }, { 'indent': '+1' }],
    [{ 'align': [] }],
    ['link', 'image'],
    ['blockquote', 'code-block'],
    ['clean']
  ],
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
  id,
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

// Additional CSS styles needed for proper integration with Tailwind
// These can be added to your global CSS or scoped component CSS
export const richTextEditorStyles = `
  .quill {
    display: flex;
    flex-direction: column;
    min-height: 200px;
  }

  .ql-toolbar.ql-snow {
    border-top-left-radius: 0.375rem;
    border-top-right-radius: 0.375rem;
    border-bottom: 1px solid hsl(var(--border));
    background-color: hsl(var(--muted));
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .ql-container.ql-snow {
    border: none;
    border-bottom-left-radius: 0.375rem;
    border-bottom-right-radius: 0.375rem;
    background-color: hsl(var(--background));
    height: auto;
    flex-grow: 1;
    overflow-y: auto;
    overflow-x: hidden;
    position: relative;
  }

  .ql-editor {
    min-height: 150px;
    font-size: 0.875rem;
    line-height: 1.5;
    padding: 1rem;
    color: hsl(var(--foreground));
    height: 100%;
    position: relative;
  }

  .ql-editor.ql-blank::before {
    color: hsl(var(--muted-foreground));
    font-style: normal;
  }

  /* Fix for paste jumps */
  .ql-clipboard {
    position: fixed;
    display: none;
    left: -100000px;
    height: 1px;
    overflow-y: hidden;
    top: 50%;
  }
  
  /* Prevent unwanted scroll resets */
  .ql-editor {
    scroll-behavior: auto !important;
  }
  
  /* Fix selections and focus behavior */
  .ql-container:focus-within {
    scroll-behavior: auto !important;
  }

  /* Dark mode adjustments */
  .dark .ql-toolbar.ql-snow {
    border-color: hsl(var(--border));
  }
  
  .dark .ql-container.ql-snow,
  .dark .ql-editor {
    color: hsl(var(--foreground));
  }
  
  .dark .ql-snow .ql-stroke {
    stroke: hsl(var(--foreground));
  }
  
  .dark .ql-snow .ql-fill {
    fill: hsl(var(--foreground));
  }
`;

export default RichTextEditor;