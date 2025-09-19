import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useToast } from '../../components/Toast';

export default function Dashboard() {
  const { showSuccess, showError, showInfo } = useToast();
  const [stats, setStats] = useState<{users:number;products:number;orders:number;revenue:number}>({users:0,products:0,orders:0,revenue:0});
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // product form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [categories, setCategories] = useState<Array<{id:number;name:string}>>([]);
  const [newCategory, setNewCategory] = useState('');
  const [price, setPrice] = useState<string>('0');
  const [imageUrl, setImageUrl] = useState('');
  const [isSpecial, setIsSpecial] = useState(false);

  const uploadImage = async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    if (categoryId !== '' && categories.length) {
      const cat = categories.find(c=> c.id === categoryId);
      if (cat) form.append('category', cat.name);
    }
    if (name.trim()) form.append('title', name.trim());
    const { data } = await api.post('/upload.php', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    setImageUrl(data.url);
  };
  useEffect(() => {
    api.get('/admin_stats.php').then((r:{data:any})=> setStats(r.data));
    api.get('/categories.php').then((r:{data:any})=> setCategories(r.data));
  }, []);

  useEffect(() => {
    if (showForm) {
      api.get('/categories.php').then((r:{data:any})=> setCategories(r.data));
    }
  }, [showForm]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true); setError(''); setSuccess('');
    try {
      await api.post('/products.php', {
        name,
        description,
        category_id: categoryId === '' ? null : Number(categoryId),
        price: Number(price),
        image_url: imageUrl,
        is_special: isSpecial,
      });
      setSuccess('تمت إضافة المنتج بنجاح');
      showSuccess('تمت إضافة المنتج بنجاح');
      setName(''); setDescription(''); setCategoryId(''); setPrice('0'); setImageUrl(''); setIsSpecial(false);
      const r:any = await api.get('/admin_stats.php');
      setStats(r.data);
    } catch (err:any) {
      const errorMessage = err?.response?.data?.error || 'تعذر إضافة المنتج';
      setError(errorMessage);
      showError(errorMessage);
    } finally { setFormLoading(false); }
  };
  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard-header">
        <div className="admin-dashboard-title-section">
          <h1 className="admin-dashboard-title">مرحباً بك في لوحة التحكم</h1>
          <p className="admin-dashboard-subtitle">نظرة عامة على إحصائيات النظام والأداء</p>
        </div>
        <button className="admin-btn-primary" onClick={()=> setShowForm(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          إضافة منتج جديد
        </button>
      </div>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-users">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <div className="admin-stat-content">
            <div className="admin-stat-value">{stats.users}</div>
            <div className="admin-stat-label">المستخدمون</div>
            <div className="admin-stat-change positive">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="23,6 13,16 3,6"/>
              </svg>
              +12% من الشهر الماضي
            </div>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-products">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
          </div>
          <div className="admin-stat-content">
            <div className="admin-stat-value">{stats.products}</div>
            <div className="admin-stat-label">المنتجات</div>
            <div className="admin-stat-change positive">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="23,6 13,16 3,6"/>
              </svg>
              +8 منتجات جديدة
            </div>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-orders">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
              <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
            </svg>
          </div>
          <div className="admin-stat-content">
            <div className="admin-stat-value">{stats.orders}</div>
            <div className="admin-stat-label">الطلبات</div>
            <div className="admin-stat-change positive">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="23,6 13,16 3,6"/>
              </svg>
              +15% من الأسبوع الماضي
            </div>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-revenue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23"/>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
          </div>
          <div className="admin-stat-content">
            <div className="admin-stat-value">{stats.revenue.toLocaleString('ar-EG')} ر.س</div>
            <div className="admin-stat-label">الإيرادات</div>
            <div className="admin-stat-change positive">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="23,6 13,16 3,6"/>
              </svg>
              +22% من الشهر الماضي
            </div>
          </div>
        </div>
      </div>


      {showForm && (
        <div className="modal-backdrop" onClick={()=> setShowForm(false)}>
          <div className="modal" onClick={(e)=> e.stopPropagation()}>
            <h2>إضافة منتج جديد</h2>
            <form className="form" onSubmit={submit}>
              <label>اسم المنتج<input value={name} onChange={e=>setName(e.target.value)} required /></label>
              <label>الوصف<textarea rows={3} value={description} onChange={e=>setDescription(e.target.value)} /></label>
              <label>التصنيف
                <select value={categoryId === '' ? '' : String(categoryId)} onChange={e=> setCategoryId(e.target.value === '' ? '' : Number(e.target.value))}>
                  <option value="">— بدون تصنيف —</option>
                  {categories.map((c)=> <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <div style={{display:'flex', gap:8, alignItems:'end'}}>
                <label style={{flex:1}}>إضافة تصنيف جديد<input value={newCategory} onChange={e=> setNewCategory(e.target.value)} placeholder="اسم التصنيف" /></label>
                <button type="button" className="btn" onClick={async()=>{
                  if(!newCategory.trim()) return;
                  try { await api.post('/categories.php', { name: newCategory.trim() });
                    setNewCategory('');
                    const r:any = await api.get('/categories.php');
                    setCategories(r.data);
                  } catch { setError('تعذر إضافة التصنيف'); }
                }}>إضافة</button>
              </div>
              <label>السعر<input type="number" step="0.01" value={price} onChange={e=>setPrice(e.target.value)} required /></label>
              <label>الصورة
                <input type="file" accept="image/*" onChange={e=> { const f=e.target.files?.[0]; if (f) uploadImage(f).catch(()=> setError('تعذر رفع الصورة')); }} />
              </label>
              {imageUrl && <img src={imageUrl} alt="preview" style={{width:120,borderRadius:8,border:'1px solid #222'}} />}
              <label style={{display:'flex',alignItems:'center',gap:8}}>
                <input type="checkbox" checked={isSpecial} onChange={e=>setIsSpecial(e.target.checked)} />
                منتج مميز
              </label>
              {error && <div className="error">{error}</div>}
              {success && <div className="success">{success}</div>}
              <div style={{display:'flex',gap:8,justifyContent:'flex-end'}}>
                <button type="button" className="btn" onClick={()=> setShowForm(false)}>إلغاء</button>
                <button className="cta" disabled={formLoading} type="submit">{formLoading ? 'جارٍ الحفظ...' : 'حفظ المنتج'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
