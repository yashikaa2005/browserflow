export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center p-8 text-center border border-dashed border-gray-800 rounded-xl bg-gray-900/50">
    {Icon && (
      <div className="w-12 h-12 mb-4 rounded-full bg-gray-800 flex items-center justify-center text-gray-400">
        <Icon className="w-6 h-6" />
      </div>
    )}
    <h3 className="text-lg font-medium text-gray-200 mb-1">{title}</h3>
    {description && <p className="text-sm text-gray-500 mb-6 max-w-sm">{description}</p>}
    {action && <div>{action}</div>}
  </div>
);
