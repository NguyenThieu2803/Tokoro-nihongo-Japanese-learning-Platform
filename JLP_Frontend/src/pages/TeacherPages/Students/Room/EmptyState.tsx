const EmptyState = () => (
  <div className="flex-1 flex items-center justify-center bg-gray-50">
    <div className="text-center p-8 max-w-md">
      <div className="text-gray-400 mb-4">
        <svg
          className="w-16 h-16 mx-auto"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 6v6m0 0v6m0-6h6m-6 0H6"
          ></path>
        </svg>
      </div>
      <h3 className="text-xl font-medium text-gray-900 mb-2">
        You have no class yet
      </h3>
      <p className="text-gray-500">
        Let's get started usage feature in your class.
      </p>
    </div>
  </div>
);

export default EmptyState;
