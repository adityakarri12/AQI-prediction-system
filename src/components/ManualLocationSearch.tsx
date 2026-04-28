import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { HiSearch } from 'react-icons/hi';
import { getApiUrl } from '../../utils/apiBase';

interface City {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

interface ManualLocationSearchProps {
  onLocationSelect: (location: { lat: number; lon: number; city: string; region: string; country: string }) => void;
}

export const ManualLocationSearch: React.FC<ManualLocationSearchProps> = ({ onLocationSelect }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<City[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length < 3) {
      setError('Please enter at least 3 characters to search.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResults([]);

    try {
      const response = await fetch(getApiUrl(`/search-city?q=${encodeURIComponent(query)}`));
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch cities');
      }
      if (data.length === 0) {
        setError('No cities found for your query.');
      }
      setResults(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(message);
      console.error('City search failed:', err);
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  const handleSelectCity = (city: City) => {
    onLocationSelect({
      lat: city.lat,
      lon: city.lon,
      city: city.name,
      region: city.state || '',
      country: city.country,
    });
    setQuery('');
    setResults([]);
  };

  return (
    <div className="relative max-w-md mx-auto my-4">
      <form onSubmit={handleSearch} className="flex items-center gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter city name..."
          className="w-full px-4 py-2 rounded-full border border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        <motion.button
          type="submit"
          className="p-3 rounded-full bg-blue-500 text-white disabled:bg-slate-400"
          disabled={isLoading}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {isLoading ? '...' : <HiSearch />}
        </motion.button>
      </form>

      {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}

      {results.length > 0 && (
        <motion.ul
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto"
        >
          {results.map((city) => (
            <li
              key={`${city.name}-${city.lat}-${city.lon}`}
              onClick={() => handleSelectCity(city)}
              className="px-4 py-2 cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/50"
            >
              {city.name}, {city.state ? `${city.state}, ` : ''}{city.country}
            </li>
          ))}
        </motion.ul>
      )}
    </div>
  );
};