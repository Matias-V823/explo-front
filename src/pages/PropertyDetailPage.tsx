import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Building2, Loader2, MapPin, Pencil, Trash, UserRound } from 'lucide-react'
import { fetchProperty } from '../api/properties'
import type { PropertyDetail } from '../api/properties'
import PropertyImageGallery from '../components/properties/PropertyImageGallery'
import PropertyPersonCard from '../components/properties/PropertyPersonCard'
import PropertyUtilities from '../components/properties/PropertyUtilities'
import PropertyFinancials from '../components/properties/PropertyFinancials'
import PropertyDocumentList from '../components/properties/PropertyDocumentList'
import PropertyDateList from '../components/properties/PropertyDateList'
import PropertyStats from '../components/properties/PropertyStats'
import DeletePropertyModal from '../components/properties/DeletePropertyModal'
import PortalPublishSection from '../components/properties/PortalPublishSection'
import { AVAILABILITY_CONFIG } from '../utils/property'

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [property, setProperty] = useState<PropertyDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  useEffect(() => {
    if (!id) return
    fetchProperty(Number(id))
      .then(setProperty)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 size={24} strokeWidth={1.5} className="text-zinc-300 animate-spin" />
      </div>
    )
  }

  if (notFound || !property) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3">
        <Building2 size={32} strokeWidth={1.4} className="text-zinc-300" />
        <p className="text-[14px] font-medium text-ink-3">Propiedad no encontrada</p>
        <button onClick={() => navigate('/propiedades')} className="text-[13px] text-sky hover:underline">
          Volver al listado
        </button>
      </div>
    )
  }

  const badge = AVAILABILITY_CONFIG[property.availability]

  return (
    <div className="flex flex-col xl:flex-row items-start gap-5 xl:gap-6 px-4 md:px-6 xl:px-7 pt-5 md:pt-6 pb-10">

      {/* ── Left column ── */}
      <div className="flex flex-col w-full xl:w-[44%] xl:shrink-0 gap-4">
        <PropertyImageGallery
          images={property.images}
          name={property.name}
          valueUF={property.valueUF}
          badgeLabel={badge.label}
          badgeClass={badge.badgeClass}
          onBack={() => navigate('/propiedades')}
        />

        {/* Personas involucradas */}
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.6px] text-zinc-400 mb-2.5">
            Personas involucradas
          </p>
          <div className="flex gap-2.5">
            <PropertyPersonCard person={property.owner} role="owner" roleLabel="Propietario" />
            {property.tenant ? (
              <PropertyPersonCard person={property.tenant} role="tenant" roleLabel="Arrendatario" />
            ) : (
              <div className="flex-1 rounded-2xl border border-dashed border-zinc-200 bg-white flex flex-col items-center justify-center gap-1.5 min-h-25">
                <UserRound size={16} strokeWidth={1.4} className="text-zinc-300" />
                <p className="text-[11px] text-zinc-400">Sin arrendatario</p>
              </div>
            )}
          </div>
        </div>

        <PropertyDateList dates={property.importantDates} />
      </div>

      {/* ── Right column ── */}
      <div className="flex-1 flex flex-col w-full xl:mt-[14%]">

        {/* Header — outside the card */}
        <div className="flex items-start justify-between gap-3 mb-4 px-1">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.7px] text-zinc-400 mb-1.5">
              {property.category} · {[property.commune?.name, property.city.name].filter(Boolean).join(', ')}
            </p>
            <h1 className="text-[22px] md:text-[28px] xl:text-[30px] font-extrabold text-ink tracking-[-1.2px] leading-[1.1]">
              {property.name}
            </h1>
            <div className="flex items-start flex-wrap gap-x-1.5 gap-y-0.5 text-[13px] text-zinc-400 mt-1.5">
              <MapPin size={13} strokeWidth={1.8} className="shrink-0 mt-0.5" />
              <span className="break-words">{[property.address, property.commune?.name, property.city.name, property.country.name].filter(Boolean).join(', ')}</span>
            </div>
          </div>
          <div className='flex gap-2'>
            <button
              onClick={() => navigate(`/propiedades/${property.id}/editar`)}
              className="flex items-center gap-2 px-2 py-2 bg-ink text-white text-[10px] font-semibold rounded-full hover:bg-ink/85 transition-colors cursor-pointer shrink-0 mt-1"
            >
              <Pencil size={12} strokeWidth={2.5} />
            </button>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="flex items-center gap-2 px-2 py-2 bg-red-600/90 text-white text-[10px] font-semibold rounded-full hover:bg-red-700 transition-colors cursor-pointer shrink-0 mt-1"
            >
              <Trash size={12} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Detail card */}
        <div className="bg-white rounded-3xl shadow-sm overflow-y-auto xl:max-h-[150vh] px-5 md:px-7 py-6
          [&::-webkit-scrollbar]:w-1.5
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:bg-zinc-200
          [&::-webkit-scrollbar-thumb]:rounded-full"
        >
          <p className="text-[13.5px] text-zinc-500 leading-[1.7] mb-5">{property.description}</p>

          <PropertyStats program={property.program} />

          <div className="border-t border-zinc-100 my-5" />

          <h2 className="text-[15px] font-bold text-ink tracking-[-0.3px] mb-3">Servicios básicos</h2>
          <PropertyUtilities utilities={property.utilities} />

          {property.financials && <PropertyFinancials f={property.financials} />}

          <PropertyDocumentList documents={property.documents} />

          <div className="border-t border-zinc-100 my-5" />
          <PortalPublishSection propertyId={property.id} property={property} />
        </div>

      </div>
      {showDeleteModal && (
        <DeletePropertyModal
          propertyId={property.id}
          propertyName={property.name}
          onClose={() => setShowDeleteModal(false)}
          onDeleted={() => navigate('/propiedades')}
        />
      )}
    </div>
  )
}
