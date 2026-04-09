import {
  DndContext,
  closestCenter,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { QuestionItem } from '../showTypes'
import {
  addCatalogQuestion,
  deleteCatalogQuestion,
  getCatalog,
  reorderCatalogQuestions,
  updateCatalogQuestion,
  type CatalogDetail,
} from '../catalogsApi'

function SortableRow({
  q,
  onEdit,
  onDelete,
}: {
  q: QuestionItem
  onEdit: () => void
  onDelete: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: q.id,
  })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.7 : 1,
  }
  return (
    <li ref={setNodeRef} style={style} className="catalog-sort-row">
      <button
        type="button"
        className="ghost drag-handle"
        aria-label="Ziehen"
        {...attributes}
        {...listeners}
      >
        ⣿
      </button>
      <div className="catalog-sort-body">
        <p className="catalog-q-text">{q.text}</p>
        <p className="muted catalog-q-meta">
          Lösung: {q.solution || '—'} · {q.points ?? 10} Punkte
        </p>
        <div className="btn-row">
          <button type="button" className="ghost small" onClick={onEdit}>
            Bearbeiten
          </button>
          <button type="button" className="ghost danger small" onClick={onDelete}>
            Löschen
          </button>
        </div>
      </div>
    </li>
  )
}

export default function CatalogEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [catalog, setCatalog] = useState<CatalogDetail | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [qText, setQText] = useState('')
  const [qSol, setQSol] = useState('')
  const [qPts, setQPts] = useState(10)
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const [editSol, setEditSol] = useState('')
  const [editPts, setEditPts] = useState(10)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  async function load() {
    if (!id) {
      return
    }
    setLoadError(null)
    try {
      const c = await getCatalog(id)
      if (!c) {
        navigate('/catalogs', { replace: true })
        return
      }
      setCatalog(c)
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Laden fehlgeschlagen')
    }
  }

  useEffect(() => {
    void load()
  }, [id, navigate])

  async function onAdd() {
    if (!id) {
      return
    }
    setFormError(null)
    setPending(true)
    try {
      await addCatalogQuestion(id, qText, qSol, qPts)
      setQText('')
      setQSol('')
      setQPts(10)
      await load()
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Speichern fehlgeschlagen')
    } finally {
      setPending(false)
    }
  }

  async function onSaveEdit() {
    if (!id || !editId) {
      return
    }
    setFormError(null)
    setPending(true)
    try {
      await updateCatalogQuestion(id, editId, editText, editSol, editPts)
      setEditId(null)
      await load()
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Speichern fehlgeschlagen')
    } finally {
      setPending(false)
    }
  }

  async function onDeleteQuestion(qid: string) {
    if (!id || !window.confirm('Frage wirklich löschen?')) {
      return
    }
    setFormError(null)
    try {
      await deleteCatalogQuestion(id, qid)
      await load()
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Löschen fehlgeschlagen')
    }
  }

  function startEdit(q: QuestionItem) {
    setEditId(q.id)
    setEditText(q.text)
    setEditSol(q.solution)
    setEditPts(q.points ?? 10)
  }

  async function handleDragEnd(event: DragEndEvent) {
    if (!catalog || !id || !event.over || event.active.id === event.over.id) {
      return
    }
    const oldIndex = catalog.questions.findIndex((x) => x.id === event.active.id)
    const newIndex = catalog.questions.findIndex((x) => x.id === event.over!.id)
    if (oldIndex < 0 || newIndex < 0) {
      return
    }
    const next = arrayMove(catalog.questions, oldIndex, newIndex)
    setCatalog({ ...catalog, questions: next })
    try {
      await reorderCatalogQuestions(
        id,
        next.map((x) => x.id),
      )
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Reihenfolge nicht gespeichert')
      void load()
    }
  }

  if (!id) {
    return null
  }

  return (
    <div className="shell shell-wide">
      <p className="back-row">
        <Link className="back-link" to="/catalogs">
          ← Alle Kataloge
        </Link>
      </p>
      <header className="header">
        <h1>{catalog?.name ?? 'Katalog'}</h1>
        <p className="muted">Fragen per Ziehen sortieren, Punkte pro Frage festlegen.</p>
      </header>

      {loadError ? <p className="error banner-error">{loadError}</p> : null}
      {formError ? <p className="error banner-error">{formError}</p> : null}

      <section className="card">
        <h2 className="panel-title">Frage hinzufügen</h2>
        <label className="field">
          <span>Frage</span>
          <textarea
            value={qText}
            onChange={(e) => setQText(e.target.value)}
            rows={3}
            disabled={pending || !catalog}
            placeholder="Fragetext"
          />
        </label>
        <label className="field">
          <span>Lösung (für Moderation)</span>
          <textarea
            value={qSol}
            onChange={(e) => setQSol(e.target.value)}
            rows={2}
            disabled={pending || !catalog}
            placeholder="Kurze Antwort / Lösung"
          />
        </label>
        <label className="field inline-timer-field">
          <span>Punkte bei richtiger Antwort</span>
          <input
            type="number"
            min={0}
            max={9999}
            value={qPts}
            onChange={(e) => setQPts(Math.max(0, Number(e.target.value) || 0))}
            disabled={pending || !catalog}
          />
        </label>
        <button
          type="button"
          className="primary"
          disabled={pending || !catalog || !qText.trim()}
          onClick={() => void onAdd()}
        >
          Hinzufügen
        </button>
      </section>

      <section className="card">
        <h2 className="panel-title">Fragen ({catalog?.questions.length ?? 0})</h2>
        {!catalog || catalog.questions.length === 0 ? (
          <p className="muted">Noch keine Fragen.</p>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={catalog.questions.map((q) => q.id)} strategy={verticalListSortingStrategy}>
              <ul className="catalog-sort-list">
                {catalog.questions.map((q) => (
                  <SortableRow
                    key={q.id}
                    q={q}
                    onEdit={() => startEdit(q)}
                    onDelete={() => void onDeleteQuestion(q.id)}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}
      </section>

      {editId ? (
        <section className="card catalog-edit-modal">
          <h2 className="panel-title">Frage bearbeiten</h2>
          <label className="field">
            <span>Frage</span>
            <textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={3} />
          </label>
          <label className="field">
            <span>Lösung</span>
            <textarea value={editSol} onChange={(e) => setEditSol(e.target.value)} rows={2} />
          </label>
          <label className="field inline-timer-field">
            <span>Punkte</span>
            <input
              type="number"
              min={0}
              max={9999}
              value={editPts}
              onChange={(e) => setEditPts(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <div className="btn-row">
            <button type="button" className="primary narrow" onClick={() => void onSaveEdit()}>
              Speichern
            </button>
            <button type="button" className="ghost" onClick={() => setEditId(null)}>
              Abbrechen
            </button>
          </div>
        </section>
      ) : null}
    </div>
  )
}
