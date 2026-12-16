
export default function StatCard({ icon: Icon, label, value, color }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${color}`}>
        <Icon size={21} />
      </div>

      <p>{label}</p>
      <h2>{value}</h2>
    </article>
  );
}
