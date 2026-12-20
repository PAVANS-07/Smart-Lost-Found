import { ImagePlus, Sparkles, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { COLOR_OPTIONS, ITEM_CATEGORIES, QUICK_LOCATIONS } from '../data/knowledgeBase';
import { findMatchesForDraft } from '../engine/matcher';
import { generateId, getTodayIso } from '../utils/format';
import { compressImageFile } from '../utils/image';
export function ReportModal({ isOpen, initialType, editingItem, existingItems, onClose, onSave, onViewMatchCandidate, }) {
    const [type, setType] = useState(initialType);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('Audio');
    const [color, setColor] = useState('Black');
    const [brand, setBrand] = useState('');
    const [location, setLocation] = useState('');
    const [date, setDate] = useState(getTodayIso());
    const [contactName, setContactName] = useState('');
    const [contactInfo, setContactInfo] = useState('');
    const [imageDataUrl, setImageDataUrl] = useState(undefined);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState('');
    const [imgError, setImgError] = useState('');
    const fileInputRef = useRef(null);
    useEffect(() => {
        if (!isOpen)
            return;
        if (editingItem) {
            setType(editingItem.type);
            setTitle(editingItem.title);
            setDescription(editingItem.description);
            setCategory(editingItem.category);
            setColor(editingItem.color);
            setBrand(editingItem.brand ?? '');
            setLocation(editingItem.location);
            setDate(editingItem.date);
            setContactName(editingItem.contactName);
            setContactInfo(editingItem.contactInfo);
            setImageDataUrl(editingItem.imageDataUrl);
        }
        else {
            setType(initialType);
            setTitle('');
            setDescription('');
            setCategory('Audio');
            setColor('Black');
            setBrand('');
            setLocation('');
            setDate(getTodayIso());
            setContactName('');
            setContactInfo('');
            setImageDataUrl(undefined);
        }
        setError('');
        setImgError('');
    }, [isOpen, initialType, editingItem]);
    useEffect(() => {
        if (!isOpen)
            return;
        const onEsc = (e) => {
            if (e.key === 'Escape')
                onClose();
        };
        window.addEventListener('keydown', onEsc);
        return () => window.removeEventListener('keydown', onEsc);
    }, [isOpen, onClose]);
    const liveMatches = useMemo(() => {
        if (!isOpen || editingItem)
            return [];
        return findMatchesForDraft({ type, title, description, category, color, location, date, brand }, existingItems, 40, 3);
    }, [isOpen, editingItem, type, title, description, category, color, location, date, brand, existingItems]);
    if (!isOpen)
        return null;
    const processFile = async (file) => {
        setImgError('');
        try {
            const compressed = await compressImageFile(file, 640, 0.72);
            setImageDataUrl(compressed);
        }
        catch (err) {
            setImgError(err instanceof Error ? err.message : 'Failed to process image.');
        }
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) {
            setError('Please enter a short item title (e.g., "Black Apple earbuds").');
            return;
        }
        if (!location.trim()) {
            setError('Please provide the location where it was lost or found.');
            return;
        }
        if (!date) {
            setError('Please select a date.');
            return;
        }
        const finalImage = imageDataUrl;
        const payload = editingItem
            ? {
                ...editingItem,
                type,
                title: title.trim(),
                description: description.trim(),
                category,
                color,
                brand: brand.trim() || undefined,
                location: location.trim(),
                date,
                contactName: contactName.trim() || 'Anonymous',
                contactInfo: contactInfo.trim(),
                imageDataUrl: finalImage,
            }
            : {
                id: generateId(),
                type,
                status: 'open',
                title: title.trim(),
                description: description.trim(),
                category,
                color,
                brand: brand.trim() || undefined,
                location: location.trim(),
                date,
                contactName: contactName.trim() || 'Anonymous',
                contactInfo: contactInfo.trim(),
                imageDataUrl: finalImage,
                createdAt: new Date().toISOString(),
            };
        onSave(payload, Boolean(editingItem));
        onClose();
    };
    return (<div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="report-modal-title" onMouseDown={(e) => {
            if (e.target === e.currentTarget)
                onClose();
        }}>
      <div className="modal">
        <div className="modal-header">
          <h2 id="report-modal-title">
            {editingItem ? 'Edit Item Report' : 'Report Lost or Found Item'}
          </h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={18}/>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="type-toggle" role="radiogroup" aria-label="Report type">
              <button type="button" className={`type-option ${type === 'lost' ? 'active-lost' : ''}`} onClick={() => setType('lost')} role="radio" aria-checked={type === 'lost'}>
                I Lost an Item
              </button>
              <button type="button" className={`type-option ${type === 'found' ? 'active-found' : ''}`} onClick={() => setType('found')} role="radio" aria-checked={type === 'found'}>
                I Found an Item
              </button>
            </div>

            <div className="form-grid">
              <div className="field field-full">
                <label htmlFor="item-title">Item title *</label>
                <input id="item-title" type="text" value={title} onChange={(e) => {
            setTitle(e.target.value);
            setError('');
        }} placeholder={type === 'lost'
            ? 'e.g., Lost black Apple earbuds'
            : 'e.g., Found black AirPods near the cafeteria'} autoFocus/>
              </div>

              <div className="field field-full">
                <label htmlFor="item-desc">Description</label>
                <textarea id="item-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Include distinctive details: case type, stickers, scratches, contents, brand..."/>
              </div>

              <div className="field">
                <label htmlFor="item-category">Category</label>
                <select id="item-category" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {ITEM_CATEGORIES.map((c) => (<option key={c} value={c}>
                      {c}
                    </option>))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="item-color">Primary color</label>
                <select id="item-color" value={color} onChange={(e) => setColor(e.target.value)}>
                  {COLOR_OPTIONS.map((c) => (<option key={c} value={c}>
                      {c}
                    </option>))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="item-date">
                  Date {type === 'lost' ? 'lost' : 'found'} *
                </label>
                <input id="item-date" type="date" value={date} max={getTodayIso()} onChange={(e) => setDate(e.target.value)}/>
              </div>

              <div className="field">
                <label htmlFor="item-brand">Brand (optional)</label>
                <input id="item-brand" type="text" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g., Apple, Fossil, Hydro Flask"/>
              </div>

              <div className="field field-full">
                <label htmlFor="item-location">Location *</label>
                <input id="item-location" type="text" value={location} onChange={(e) => {
            setLocation(e.target.value);
            setError('');
        }} placeholder="Where was it last seen or found?"/>
                <div className="chip-suggestions">
                  {QUICK_LOCATIONS.map((loc) => (<button key={loc} type="button" className="chip-btn" onClick={() => setLocation(loc)}>
                      {loc}
                    </button>))}
                </div>
              </div>

              <div className="field">
                <label htmlFor="contact-name">Your name</label>
                <input id="contact-name" type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="e.g., Alex Morgan"/>
              </div>

              <div className="field">
                <label htmlFor="contact-info">Contact email or phone</label>
                <input id="contact-info" type="text" value={contactInfo} onChange={(e) => setContactInfo(e.target.value)} placeholder="e.g., alex@campus.edu"/>
              </div>

              <div className="field field-full">
                <label>Item photo (optional — auto-compressed for local storage)</label>
                {imageDataUrl ? (<div className="image-preview-wrap">
                    <img src={imageDataUrl} alt="Selected item preview"/>
                    <button type="button" className="remove-img-btn" onClick={() => setImageDataUrl(undefined)}>
                      <Trash2 size={13}/>
                      Remove
                    </button>
                  </div>) : (<>
                    <div className={`dropzone ${isDragging ? 'dragging' : ''}`} onClick={() => fileInputRef.current?.click()} onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
            }} onDragLeave={() => setIsDragging(false)} onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file)
                    processFile(file);
            }} role="button" tabIndex={0} onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                }
            }}>
                      <ImagePlus size={22} style={{ margin: '0 auto 6px', color: 'var(--brand)' }}/>
                      <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                        Drop an image here or click to upload
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                        PNG, JPG, or WebP &middot; resized to fit browser localStorage
                      </div>
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*" className="sr-only" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file)
                    processFile(file);
                e.target.value = '';
            }}/>
                  </>)}
                {imgError && <div className="form-error">{imgError}</div>}
              </div>
            </div>

            {liveMatches.length > 0 && (<div className="live-preview-box" aria-live="polite">
                <div className="live-preview-title">
                  <Sparkles size={14} aria-hidden="true"/>
                  Possible existing match{liveMatches.length > 1 ? 'es' : ''} spotted while typing!
                </div>
                {liveMatches.map((m) => {
                const candidate = type === 'lost' ? m.foundItem : m.lostItem;
                return (<div key={candidate.id} className="live-preview-item">
                      <div>
                        <strong style={{ fontSize: '0.86rem' }}>{candidate.title}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                          {candidate.location} &middot; {m.summary}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="match-pill">{m.score}%</span>
                        {onViewMatchCandidate && (<button type="button" className="btn btn-ghost btn-sm" onClick={() => onViewMatchCandidate(candidate)}>
                            View
                          </button>)}
                      </div>
                    </div>);
            })}
              </div>)}

            {error && (<div className="form-error" style={{ marginTop: 12 }}>
                {error}
              </div>)}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={`btn ${type === 'lost' ? 'btn-lost' : 'btn-primary'}`}>
              {editingItem
            ? 'Save Changes'
            : type === 'lost'
                ? 'Post Lost Report'
                : 'Post Found Report'}
            </button>
          </div>
        </form>
      </div>
    </div>);
}
