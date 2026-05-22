import { useState, useEffect } from 'react';
import {
  getFaqs,
  addFaq,
  updateFaq,
  deleteFaq,
  bulkAddFaqs,
  reorderFaqs,
} from '../../services/api';

export default function Step4FAQs({ dark, formData }) {
  const [faqs, setFaqs]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState({ question: '', reponse: '' });
  const [reordering, setReordering] = useState(false);

  // Theme
  const t   = dark ? 'text-white'      : 'text-gray-800';
  const ts  = dark ? 'text-gray-400'   : 'text-gray-500';
  const bg  = dark ? 'bg-gray-900'     : 'bg-white';
  const bg2 = dark ? 'bg-gray-800'     : 'bg-gray-50';
  const bd  = dark ? 'border-gray-800' : 'border-gray-200';
  const inp = dark
    ? 'bg-gray-800 border-gray-700 text-white focus:border-emerald-500'
    : 'bg-white border-gray-200 text-gray-800 focus:border-emerald-500';

  // ============================================
  // SMART TEMPLATES par business_type
  // ============================================
  const TEMPLATES = {
    restaurant: [
      { question: 'Quels sont vos horaires d\'ouverture ?', reponse: 'Nous sommes ouverts tous les jours de 11h à 23h.' },
      { question: 'Faites-vous la livraison ?',              reponse: 'Oui ! Livraison gratuite à partir de 80 MAD dans toute la ville.' },
      { question: 'Où êtes-vous situés ?',                   reponse: 'Nous sommes situés à [VOTRE ADRESSE]. Voir Google Maps : [LIEN]' },
      { question: 'Acceptez-vous les paiements par carte ?', reponse: 'Oui, nous acceptons les espèces, cartes bancaires et paiement à la livraison.' },
    ],
    ecommerce: [
      { question: 'Quels sont vos délais de livraison ?', reponse: 'Livraison sous 24-48h pour Casablanca, 3-5 jours pour les autres villes.' },
      { question: 'Comment puis-je payer ?',              reponse: 'Vous pouvez payer par carte bancaire, virement, ou paiement à la livraison.' },
      { question: 'Comment retourner un produit ?',       reponse: 'Retour gratuit sous 14 jours. Contactez-nous pour initier le retour.' },
      { question: 'Avez-vous une boutique physique ?',    reponse: 'Oui, notre boutique est située à [VOTRE ADRESSE].' },
    ],
    beaute: [
      { question: 'Comment réserver un rendez-vous ?',  reponse: 'Vous pouvez réserver directement ici ou nous appeler au [TÉLÉPHONE].' },
      { question: 'Quels services proposez-vous ?',     reponse: 'Coiffure, manucure, soins du visage, maquillage et plus encore!' },
      { question: 'Quels sont vos tarifs ?',            reponse: 'Coupe à partir de 80 MAD, soins à partir de 150 MAD. Tarifs détaillés sur demande.' },
      { question: 'Faites-vous à domicile ?',           reponse: 'Oui, nous proposons des prestations à domicile sur Casablanca.' },
    ],
    immobilier: [
      { question: 'Comment visiter un bien ?',          reponse: 'Contactez-nous pour planifier une visite. Disponibilités flexibles.' },
      { question: 'Quels documents fournir ?',          reponse: 'CIN, justificatif de revenus, et acompte selon le bien.' },
      { question: 'Avez-vous des biens à louer ?',      reponse: 'Oui ! Appartements, studios et villas. Précisez votre budget pour suggestions.' },
    ],
    sante: [
      { question: 'Comment prendre rendez-vous ?',      reponse: 'Appelez-nous au [TÉLÉPHONE] ou réservez en ligne via ce chat.' },
      { question: 'Acceptez-vous les mutuelles ?',      reponse: 'Oui, nous travaillons avec les principales mutuelles. Précisez la vôtre.' },
    ],
    education: [
      { question: 'Quels cours proposez-vous ?',        reponse: 'Cours particuliers et collectifs, tous niveaux. Précisez le sujet souhaité.' },
      { question: 'Quels sont vos tarifs ?',            reponse: 'À partir de 150 MAD/heure. Forfaits disponibles pour plusieurs séances.' },
    ],
    services: [
      { question: 'Quels services offrez-vous ?',       reponse: 'Plomberie, électricité, réparations diverses. Demandez un devis gratuit !' },
      { question: 'Êtes-vous disponibles en urgence ?', reponse: 'Oui, service d\'urgence 24/7 disponible. Frais supplémentaires applicables.' },
    ],
    autre: [
      { question: 'Comment vous contacter ?',           reponse: 'Vous pouvez nous joindre via WhatsApp ou par téléphone au [TÉLÉPHONE].' },
      { question: 'Quels sont vos horaires ?',          reponse: 'Disponibles du lundi au samedi de 9h à 19h.' },
    ],
  };

  // ============================================
  // LOAD FAQs
  // ============================================
  useEffect(() => {
    loadFaqs();
  }, []);

  const loadFaqs = async () => {
    setLoading(true);
    try {
      const res = await getFaqs();
      setFaqs(res.data.faqs || []);
    } catch (e) {
      console.error('Error loading FAQs:', e);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // MODAL (Add or Edit)
  // ============================================
  const openAddModal = () => {
    setEditing(null);
    setForm({ question: '', reponse: '' });
    setShowModal(true);
  };

  const openEditModal = (f) => {
    setEditing(f);
    setForm({ question: f.question, reponse: f.reponse });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.question.trim() || !form.reponse.trim()) {
      alert('Question et réponse sont requises');
      return;
    }

    try {
      if (editing) {
        await updateFaq(editing.id, form);
      } else {
        await addFaq(form);
      }
      setShowModal(false);
      await loadFaqs();
    } catch (e) {
      alert('Erreur: ' + (e.response?.data?.message || e.message));
    }
  };

  // ============================================
  // DELETE
  // ============================================
  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette FAQ ?')) return;
    try {
      await deleteFaq(id);
      await loadFaqs();
    } catch (e) {
      alert('Erreur: ' + e.message);
    }
  };

  // ============================================
  // REORDER (up / down)
  // ============================================
  const moveItem = async (index, direction) => {
    if (reordering) return;
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= faqs.length) return;

    setReordering(true);
    const newOrder = [...faqs];
    [newOrder[index], newOrder[newIndex]] = [newOrder[newIndex], newOrder[index]];

    try {
      const payload = {
        order: newOrder.map((f, idx) => ({ id: f.id, ordre: idx })),
      };
      await reorderFaqs(payload);
      setFaqs(newOrder);
    } catch (e) {
      alert('Erreur réorganisation');
    } finally {
      setReordering(false);
    }
  };

  // ============================================
  // IMPORT TEMPLATES
  // ============================================
  const importTemplates = async () => {
    const templates = TEMPLATES[formData.business_type] || TEMPLATES.autre;
    if (!confirm(`Importer ${templates.length} FAQs suggérées pour votre secteur ?`)) return;

    try {
      await bulkAddFaqs({ faqs: templates });
      await loadFaqs();
      alert(`✅ ${templates.length} FAQs ajoutées!`);
    } catch (e) {
      alert('Erreur: ' + e.message);
    }
  };

  const currentTemplates = TEMPLATES[formData.business_type] || TEMPLATES.autre;

  // ============================================
  // RENDER
  // ============================================
  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h3 className={`text-2xl font-bold ${t}`}>❓ Questions / Réponses</h3>
        <p className={`text-sm ${ts} mt-1`}>
          Les FAQs aident l'agent à répondre rapidement aux questions courantes
        </p>
      </div>

      {/* Suggested Templates Card */}
      {faqs.length === 0 && !loading && (
        <div className={`${bg2} rounded-2xl p-5 mb-5 border-2 border-emerald-200 border-dashed`}>
          <div className="flex items-start gap-3">
            <span className="text-3xl">✨</span>
            <div className="flex-1">
              <h4 className={`font-semibold ${t}`}>
                Templates suggérés pour votre secteur
              </h4>
              <p className={`text-xs ${ts} mt-1 mb-3`}>
                Nous avons préparé <strong className="text-emerald-500">{currentTemplates.length} FAQs</strong> adaptées à votre activité.
                Personnalisez-les ensuite!
              </p>

              <div className="space-y-1.5 mb-4">
                {currentTemplates.slice(0, 3).map((tpl, i) => (
                  <div key={i} className={`text-xs ${ts} flex items-start gap-2`}>
                    <span className="text-emerald-500">→</span>
                    <span className="italic">"{tpl.question}"</span>
                  </div>
                ))}
                {currentTemplates.length > 3 && (
                  <p className={`text-xs ${ts} pl-4`}>...et {currentTemplates.length - 3} autres</p>
                )}
              </div>

              <button
                onClick={importTemplates}
                className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
              >
                ⚡ Importer les {currentTemplates.length} FAQs suggérées
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end mb-4">
        <button
          onClick={openAddModal}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition shadow-lg shadow-emerald-200"
        >
          + Ajouter une FAQ
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-3"></div>
          <p className={ts}>Chargement...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && faqs.length === 0 && (
        <div className={`${bg2} rounded-2xl p-12 text-center`}>
          <div className="text-6xl mb-3">❓</div>
          <p className={`text-lg font-semibold ${t} mb-2`}>Aucune FAQ pour le moment</p>
          <p className={`text-sm ${ts} mb-5`}>
            Ajoutez vos premières questions/réponses ou importez les templates suggérés ci-dessus
          </p>
        </div>
      )}

      {/* FAQ List */}
      {!loading && faqs.length > 0 && (
        <div className="space-y-2">
          {faqs.map((faq, idx) => (
            <div
              key={faq.id}
              className={`${bg} border ${bd} rounded-xl p-4 transition hover:border-emerald-300`}
            >
              <div className="flex items-start gap-3">
                {/* Order controls */}
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0 || reordering}
                    className={`w-6 h-6 rounded-md ${bg2} ${ts} hover:bg-emerald-50 hover:text-emerald-500 transition disabled:opacity-30 text-xs`}
                    title="Monter"
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === faqs.length - 1 || reordering}
                    className={`w-6 h-6 rounded-md ${bg2} ${ts} hover:bg-emerald-50 hover:text-emerald-500 transition disabled:opacity-30 text-xs`}
                    title="Descendre"
                  >
                    ↓
                  </button>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 mb-1.5">
                    <span className="bg-emerald-100 text-emerald-600 text-[10px] font-bold rounded-full px-2 py-0.5 shrink-0">
                      #{idx + 1}
                    </span>
                    <p className={`text-sm font-semibold ${t}`}>{faq.question}</p>
                  </div>
                  <p className={`text-xs ${ts} leading-relaxed pl-8`}>{faq.reponse}</p>
                </div>

                {/* Actions */}
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => openEditModal(faq)}
                    className={`text-xs ${ts} hover:text-emerald-500 transition px-2 py-1`}
                    title="Modifier"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleDelete(faq.id)}
                    className="text-xs text-red-400 hover:text-red-600 transition px-2 py-1"
                    title="Supprimer"
                  >
                    🗑
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Count footer */}
      {!loading && faqs.length > 0 && (
        <p className={`text-xs ${ts} text-center mt-4`}>
          {faqs.length} FAQ{faqs.length > 1 ? 's' : ''} configurée{faqs.length > 1 ? 's' : ''}
        </p>
      )}

      {/* ============================================ */}
      {/* MODAL ADD/EDIT */}
      {/* ============================================ */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
          <div className={`${bg} rounded-2xl w-full max-w-lg`}>
            <div className={`px-6 pt-5 pb-4 border-b ${bd} flex items-center justify-between`}>
              <h3 className={`font-bold text-lg ${t}`}>
                {editing ? '✏️ Modifier FAQ' : '+ Nouvelle FAQ'}
              </h3>
              <button onClick={() => setShowModal(false)} className={ts}>✕</button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className={`text-xs font-medium mb-1 block ${ts}`}>
                  Question du client <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.question}
                  onChange={e => setForm({ ...form, question: e.target.value })}
                  placeholder="ex: Quels sont vos horaires ?"
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none ${inp}`}
                />
              </div>

              <div>
                <label className={`text-xs font-medium mb-1 block ${ts}`}>
                  Votre réponse <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={form.reponse}
                  onChange={e => setForm({ ...form, reponse: e.target.value })}
                  placeholder="ex: Nous sommes ouverts tous les jours de 11h à 23h"
                  rows={4}
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none resize-none ${inp}`}
                />
                <p className={`text-[10px] ${ts} mt-1`}>
                  💡 L'agent utilisera cette réponse pour répondre aux clients
                </p>
              </div>
            </div>

            <div className={`px-6 py-4 border-t ${bd} flex gap-3`}>
              <button
                onClick={() => setShowModal(false)}
                className={`flex-1 border ${bd} ${ts} py-2.5 rounded-xl text-sm transition hover:bg-gray-50`}
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-medium transition"
              >
                {editing ? 'Mettre à jour' : 'Ajouter'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}