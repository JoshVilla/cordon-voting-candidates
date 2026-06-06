export default function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-l-2 border-gold pl-3 mb-6">
      <p className="text-gold text-[9px] tracking-[2px] uppercase font-semibold">{children}</p>
    </div>
  )
}
