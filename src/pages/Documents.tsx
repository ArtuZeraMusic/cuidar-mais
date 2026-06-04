import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import type { MedicalDocument } from '../models/types';
import { indexedDbService } from '../services/indexedDb';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { FileImage, Plus, Trash2, Eye, Camera } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import { supabaseDb } from '../services/supabaseDb';

export const Documents: React.FC = () => {
  const { medicalDocuments, addMedicalDocument, deleteMedicalDocument } = useAppStore();
  const [filter, setFilter] = useState<'all' | 'exam' | 'prescription' | 'report'>('all');
  
  // Modais
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [activeDocView, setActiveDocView] = useState<MedicalDocument | null>(null);
  const [viewImageUrl, setViewImageUrl] = useState<string | null>(null);

  // Estados do Formulário
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'exam' | 'prescription' | 'report'>('exam');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Categorias de exibição traduzidas
  const categoryLabels = {
    exam: 'Exame',
    prescription: 'Receita',
    report: 'Laudo'
  };

  // Carrega visualização da imagem quando abrir o visualizador (Lightbox)
  useEffect(() => {
    if (activeDocView) {
      if (isSupabaseConfigured && supabase) {
        supabase.storage.from('exams-bucket').list('exams', { search: activeDocView.imageId })
          .then(({ data, error }) => {
            if (!error && data && data.length > 0) {
              const file = data[0];
              const { data: { publicUrl } } = supabase!.storage
                .from('exams-bucket')
                .getPublicUrl(`exams/${file.name}`);
              setViewImageUrl(publicUrl);
            }
          });
      } else {
        indexedDbService.getImage(activeDocView.imageId).then((url) => {
          setViewImageUrl(url);
        });
      }
    } else {
      setViewImageUrl(null);
    }
  }, [activeDocView]);

  // Manipulador de imagem no input file
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    }
  };

  // Salvar novo documento no IndexedDB e na Store
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !imageFile) return;

    const imageId = 'img-' + Math.random().toString(36).substr(2, 9);
    
    try {
      if (isSupabaseConfigured) {
        // Salva arquivo binário na nuvem Supabase
        await supabaseDb.uploadExamPhoto(imageFile, imageId);
      } else {
        // Salva arquivo binário no IndexedDB local
        await indexedDbService.saveImage(imageId, imageFile);
      }
      
      // 2. Salva metadados do documento na Zustand Store
      addMedicalDocument({
        title,
        date,
        category,
        imageId
      });

      // Limpa formulário
      setIsAddOpen(false);
      setTitle('');
      setDate(format(new Date(), 'yyyy-MM-dd'));
      setImageFile(null);
      setImagePreview(null);
    } catch (err) {
      console.error("Erro ao salvar arquivo de exame:", err);
      alert("Falha ao salvar a imagem do exame.");
    }
  };

  // Excluir documento do banco físico e lógico
  const handleDelete = async (id: string, imageId: string) => {
    if (confirm("Tem certeza que deseja excluir este exame?")) {
      try {
        await indexedDbService.deleteImage(imageId);
        deleteMedicalDocument(id);
      } catch (err) {
        console.error("Erro ao deletar arquivo de imagem:", err);
      }
    }
  };

  // Filtra os documentos exibidos
  const filteredDocs = medicalDocuments.filter((doc) => {
    if (filter === 'all') return true;
    return doc.category === filter;
  });

  return (
    <div className="flex flex-col gap-6">
      
      {/* Cabeçalho */}
      <section className="flex flex-col gap-1">
        <h2 className="text-xl font-extrabold text-brand-dark m-0 leading-tight">
          Exames e Laudos
        </h2>
        <p className="text-sm font-medium text-gray-500 m-0">
          Armazene receitas e relatórios médicos de forma simples.
        </p>
      </section>

      {/* Botão de Cadastro Principal */}
      <section>
        <Button variant="primary" fullWidth onClick={() => setIsAddOpen(true)} className="h-16 text-base rounded-2xl">
          <Plus className="w-6 h-6 mr-1" /> Adicionar Novo Documento
        </Button>
      </section>

      {/* Filtros de Categoria (Filtro Largo de Toque Seguro) */}
      <div className="flex bg-gray-100 p-1.5 rounded-2xl border border-gray-200 gap-1 overflow-x-auto">
        <button
          onClick={() => setFilter('all')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            filter === 'all' ? 'bg-white text-brand-dark shadow-sm' : 'text-gray-500'
          }`}
        >
          Todos
        </button>
        <button
          onClick={() => setFilter('exam')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            filter === 'exam' ? 'bg-white text-brand-dark shadow-sm' : 'text-gray-500'
          }`}
        >
          Exames
        </button>
        <button
          onClick={() => setFilter('prescription')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            filter === 'prescription' ? 'bg-white text-brand-dark shadow-sm' : 'text-gray-500'
          }`}
        >
          Receitas
        </button>
        <button
          onClick={() => setFilter('report')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            filter === 'report' ? 'bg-white text-brand-dark shadow-sm' : 'text-gray-500'
          }`}
        >
          Laudos
        </button>
      </div>

      {/* Galeria de Documentos */}
      <section className="flex flex-col gap-4">
        {filteredDocs.length === 0 ? (
          <Card className="p-8 text-center text-gray-500 text-sm">
            Nenhum documento cadastrado nesta categoria.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredDocs.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                label={categoryLabels[doc.category]}
                onDelete={() => handleDelete(doc.id, doc.imageId)}
                onView={() => setActiveDocView(doc)}
              />
            ))}
          </div>
        )}
      </section>

      {/* MODAL DE ADICIONAR DOCUMENTO (UPLOAD / CÂMERA) */}
      <Dialog
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Adicionar Exame ou Laudo"
      >
        <form onSubmit={handleSave} className="flex flex-col gap-5 max-h-[75vh]">
          
          {/* Título do Documento */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="doc-title" className="text-sm font-bold text-gray-700">Título do Documento</label>
            <input
              id="doc-title"
              type="text"
              placeholder="Ex: Laudo Dr. Carlos Cardiologia"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-14 px-4 border-2 border-gray-200 rounded-2xl text-base font-medium outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-400"
              required
            />
          </div>

          {/* Categoria */}
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-bold text-gray-700">Tipo de Documento</span>
            <div className="grid grid-cols-3 gap-2 border-2 border-gray-100 p-2 rounded-2xl bg-gray-50 text-center">
              {(['exam', 'prescription', 'report'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`py-3 rounded-xl text-xs font-bold transition-all border-2 ${
                    category === cat ? 'bg-brand-dark text-white border-brand-dark scale-105 shadow-sm' : 'bg-white border-gray-200 text-brand-dark'
                  }`}
                >
                  {categoryLabels[cat]}
                </button>
              ))}
            </div>
          </div>

          {/* Data do Documento */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="doc-date" className="text-sm font-bold text-gray-700">Data do Documento</label>
            <input
              id="doc-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-14 px-4 border-2 border-gray-200 rounded-2xl text-base font-medium outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-400"
              required
            />
          </div>

          {/* Upload / Câmera do Celular */}
          <div className="flex flex-col gap-2">
            <span className="text-sm font-bold text-gray-700">Foto do Exame/Laudo</span>
            
            {imagePreview ? (
              <div className="relative border-2 border-dashed border-gray-200 rounded-2xl overflow-hidden aspect-video bg-gray-50 flex items-center justify-center">
                <img src={imagePreview} alt="Preview do Exame" className="w-full h-full object-contain" />
                <button
                  type="button"
                  onClick={() => { setImageFile(null); setImagePreview(null); }}
                  className="absolute bottom-3 right-3 bg-red-650 bg-red-600 text-white font-bold text-xs px-3 py-2 rounded-xl focus:ring-4 focus:ring-red-400 shadow-lg"
                >
                  Substituir Foto
                </button>
              </div>
            ) : (
              <label className="h-28 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center gap-1 bg-gray-50 cursor-pointer hover:bg-gray-100 transition focus-within:ring-4 focus-within:ring-amber-400">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment" // Habilita a câmera traseira do celular direto no Android/iOS
                  onChange={handleImageChange}
                  className="sr-only"
                  required
                />
                <Camera className="w-8 h-8 text-gray-400" />
                <span className="text-xs font-bold text-brand-dark">Tirar Foto do Laudo</span>
                <span className="text-[10px] text-gray-400 font-bold">Ou escolher arquivo do rolo de câmera</span>
              </label>
            )}
          </div>

          <Button type="submit" variant="success" fullWidth className="mt-2">
            Salvar no Histórico
          </Button>
        </form>
      </Dialog>

      {/* MODAL DE VISUALIZAR IMAGEM (LIGHTBOX / ZOOM) */}
      <Dialog
        isOpen={!!activeDocView}
        onClose={() => setActiveDocView(null)}
        title={activeDocView ? activeDocView.title : ''}
      >
        <div className="flex flex-col gap-4 items-center">
          {viewImageUrl ? (
            <div className="border border-gray-200 rounded-2xl overflow-hidden bg-gray-50 max-h-[50vh] w-full flex items-center justify-center shadow-inner">
              <img 
                src={viewImageUrl} 
                alt={activeDocView?.title} 
                className="w-full h-auto max-h-[50vh] object-contain" 
              />
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 font-bold">
              Carregando imagem...
            </div>
          )}

          {activeDocView && (
            <div className="w-full flex items-center justify-between border-t border-gray-100 pt-3 text-sm text-gray-500 font-semibold">
              <span>Tipo: {categoryLabels[activeDocView.category]}</span>
              <span>Data: {format(parseISO(activeDocView.date), 'dd/MM/yyyy')}</span>
            </div>
          )}

          <Button 
            variant="secondary" 
            fullWidth 
            onClick={() => setActiveDocView(null)}
          >
            Voltar
          </Button>
        </div>
      </Dialog>

    </div>
  );
};

// Sub-componente de Card de Documento com carregamento assíncrono de Thumbnail do IndexedDB
interface DocumentCardProps {
  doc: MedicalDocument;
  label: string;
  onDelete: () => void;
  onView: () => void;
}

const DocumentCard: React.FC<DocumentCardProps> = ({ doc, label, onDelete, onView }) => {
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  // Lazy-load a imagem do IndexedDB ou do Supabase Storage
  useEffect(() => {
    let active = true;
    
    if (isSupabaseConfigured && supabase) {
      supabase.storage.from('exams-bucket').list('exams', { search: doc.imageId })
        .then(({ data, error }) => {
          if (!error && active && data && data.length > 0) {
            const file = data[0];
            const { data: { publicUrl } } = supabase!.storage
              .from('exams-bucket')
              .getPublicUrl(`exams/${file.name}`);
            setThumbUrl(publicUrl);
          }
        });
    } else {
      indexedDbService.getImage(doc.imageId).then((url) => {
        if (active && url) {
          setThumbUrl(url);
        }
      });
    }

    return () => {
      active = false;
    };
  }, [doc.imageId]);

  const formattedDate = format(parseISO(doc.date), 'dd/MM/yyyy');

  return (
    <Card className="p-4 border-gray-200 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        {/* Thumbnail Preview */}
        {thumbUrl ? (
          <div className="w-14 h-14 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 shrink-0">
            <img src={thumbUrl} alt="Thumbnail" className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="w-14 h-14 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 shrink-0">
            <FileImage className="w-6 h-6 text-gray-400" />
          </div>
        )}

        <div className="flex flex-col">
          <span className="text-xs font-bold px-2 py-0.5 bg-gray-100 text-gray-700 rounded-lg w-max mb-1">
            {label}
          </span>
          <h4 className="text-base font-bold text-brand-dark leading-tight m-0">{doc.title}</h4>
          <span className="text-xs text-gray-500 font-semibold mt-1">Data: {formattedDate}</span>
        </div>
      </div>

      <div className="flex gap-1.5 shrink-0">
        <button
          onClick={onView}
          className="p-3 bg-gray-50 text-gray-750 hover:bg-gray-100 rounded-xl border border-gray-200 focus:ring-4 focus:ring-amber-400"
          aria-label={`Visualizar ${doc.title}`}
        >
          <Eye className="w-5 h-5" />
        </button>
        <button
          onClick={onDelete}
          className="p-3 bg-red-50 text-brand-red hover:bg-red-100 rounded-xl border border-red-200 focus:ring-4 focus:ring-red-400"
          aria-label={`Excluir ${doc.title}`}
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </Card>
  );
};
