import { Database, Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatBytes } from '../utils/format';
export function DataMenu({ itemCount, storageBytes, onExportJson, onImportJson, onResetDemo, onClearAll, }) {
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);
    const fileRef = useRef(null);
    useEffect(() => {
        const onDocClick = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const onEsc = (e) => {
            if (e.key === 'Escape')
                setOpen(false);
        };
        document.addEventListener('mousedown', onDocClick);
        document.addEventListener('keydown', onEsc);
        return () => {
            document.removeEventListener('mousedown', onDocClick);
            document.removeEventListener('keydown', onEsc);
        };
    }, []);
    const handleFile = async (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        const text = await file.text();
        onImportJson(text);
        e.target.value = '';
        setOpen(false);
    };
    return (<div className="menu-wrap" ref={wrapRef}>
      <button type="button" className="btn btn-icon" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} aria-label="Manage local storage data" title="Local storage data">
        <Database size={17}/>
      </button>

      <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" onChange={handleFile}/>

      {open && (<div className="dropdown-menu" role="menu">
          <div className="dropdown-meta">
            <strong>Browser Local Storage</strong>
            <div>
              {itemCount} items &middot; {formatBytes(storageBytes)} used
            </div>
          </div>

          <button type="button" className="dropdown-item" role="menuitem" onClick={() => {
                onExportJson();
                setOpen(false);
            }}>
            <Download size={15}/>
            Export JSON backup
          </button>

          <button type="button" className="dropdown-item" role="menuitem" onClick={() => fileRef.current?.click()}>
            <Upload size={15}/>
            Import JSON file
          </button>

          <button type="button" className="dropdown-item" role="menuitem" onClick={() => {
                onResetDemo();
                setOpen(false);
            }}>
            <RotateCcw size={15}/>
            Restore demo data
          </button>

          <button type="button" className="dropdown-item danger" role="menuitem" onClick={() => {
                onClearAll();
                setOpen(false);
            }}>
            <Trash2 size={15}/>
            Clear all items
          </button>
        </div>)}
    </div>);
}
