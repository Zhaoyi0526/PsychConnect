import React, { useEffect, useRef } from 'react';
import { Dock, DockItem } from '@/components/ui/dock';
import { 
  Bold, 
  Italic, 
  Underline, 
  List, 
  ListOrdered, 
  Link, 
  Image, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  Heading1, 
  Heading2, 
  Quote, 
  Code, 
  RotateCcw, 
  Type
} from 'lucide-react';

interface EditorToolbarProps {
  editorId: string;
}

export function EditorToolbar({ editorId }: EditorToolbarProps) {
  const quillRef = useRef<any>(null);
  
  useEffect(() => {
    // Get the Quill instance after components mount
    if (typeof window !== 'undefined') {
      // Find the Quill instance by the editor ID
      const editorElement = document.getElementById(editorId);
      if (editorElement) {
        const quillInstance = (editorElement as any).__quill;
        if (quillInstance) {
          quillRef.current = quillInstance;
        }
      }
    }
  }, [editorId]);
  
  const applyFormat = (format: string, value: any = true) => {
    if (quillRef.current) {
      const quill = quillRef.current;
      quill.focus();
      const selection = quill.getSelection();
      
      if (selection) {
        if (format === 'header') {
          quill.formatText(selection.index, selection.length, format, value);
        } else {
          quill.format(format, value);
        }
      } else {
        // If no selection, create an empty selection at the end
        const length = quill.getLength();
        quill.setSelection(length - 1, 0);
        
        // Apply format
        if (format === 'header') {
          quill.formatText(length - 1, 0, format, value);
        } else {
          quill.format(format, value);
        }
      }
    }
  };
  
  const toolbarItems = [
    {
      icon: <Bold size={18} />,
      label: 'Bold',
      onClick: () => applyFormat('bold')
    },
    {
      icon: <Italic size={18} />,
      label: 'Italic',
      onClick: () => applyFormat('italic')
    },
    {
      icon: <Underline size={18} />,
      label: 'Underline',
      onClick: () => applyFormat('underline')
    },
    {
      icon: <Heading1 size={18} />,
      label: 'Heading 1',
      onClick: () => applyFormat('header', 1)
    },
    {
      icon: <Heading2 size={18} />,
      label: 'Heading 2',
      onClick: () => applyFormat('header', 2)
    },
    {
      icon: <List size={18} />,
      label: 'Bullet List',
      onClick: () => applyFormat('list', 'bullet')
    },
    {
      icon: <ListOrdered size={18} />,
      label: 'Numbered List',
      onClick: () => applyFormat('list', 'ordered')
    },
    {
      icon: <AlignLeft size={18} />,
      label: 'Align Left',
      onClick: () => applyFormat('align', '')
    },
    {
      icon: <AlignCenter size={18} />,
      label: 'Align Center',
      onClick: () => applyFormat('align', 'center')
    },
    {
      icon: <AlignRight size={18} />,
      label: 'Align Right',
      onClick: () => applyFormat('align', 'right')
    },
    {
      icon: <Link size={18} />,
      label: 'Insert Link',
      onClick: () => {
        const url = prompt('Enter URL:');
        if (url) {
          applyFormat('link', url);
        }
      }
    },
    {
      icon: <Quote size={18} />,
      label: 'Blockquote',
      onClick: () => applyFormat('blockquote')
    },
    {
      icon: <Code size={18} />,
      label: 'Code Block',
      onClick: () => applyFormat('code-block')
    },
    {
      icon: <RotateCcw size={18} />,
      label: 'Clear Formatting',
      onClick: () => {
        if (quillRef.current) {
          const quill = quillRef.current;
          const selection = quill.getSelection();
          if (selection) {
            quill.removeFormat(selection.index, selection.length);
          }
        }
      }
    },
  ];

  return (
    <div className="my-4 flex justify-center">
      <div className="relative bg-white/95 shadow-lg border border-primary/20 dark:border-primary/30 dark:bg-zinc-900/95 py-3 px-4 rounded-xl w-auto inline-flex">
        <div className="flex flex-wrap gap-3 justify-center">
          {toolbarItems.map((item, index) => (
            <DockItem 
              key={index} 
              {...item} 
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default EditorToolbar;