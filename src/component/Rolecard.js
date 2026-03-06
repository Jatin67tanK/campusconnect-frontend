export default function RoleCard({
  title,
  description,
  icon,
  color,
  image,
}) {
  return (
    <div
      className="
        h-full
        flex flex-col
        bg-white
        rounded-2xl
        shadow-md
        hover:shadow-xl
        transition
        overflow-hidden
      "
    >
      {/* IMAGE */}
      <div className={`relative h-40 bg-gradient-to-r ${color}`}>
        <img
          src={image}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />

        <div className="absolute bottom-4 left-4 bg-white p-3 rounded-xl shadow">
          {icon}
        </div>
      </div>

      {/* CONTENT */}
      <div className="flex flex-col flex-1 p-6">
        <h3 className="text-xl font-semibold text-gray-900">{title}</h3>

        <p className="mt-2 text-gray-500 text-sm flex-1">
          {description}
        </p>

        <span className="mt-4 text-violet-600 font-medium inline-flex items-center gap-1">
          Access Portal →
        </span>
      </div>
    </div>
  );
}