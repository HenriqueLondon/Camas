import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, X } from 'lucide-react';

export type SearchField = 'all' | 'nome' | 'curso' | 'data' | 'contribuinte';

interface GlobalSearchProps {
  onSearch: (query: string, field: SearchField) => void;
  placeholder?: string;
}

export function GlobalSearch({ onSearch, placeholder = "Pesquisar..." }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [field, setField] = useState<SearchField>('all');

  const handleSearch = () => {
    onSearch(query, field);
  };

  const handleClear = () => {
    setQuery('');
    onSearch('', field);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <Select value={field} onValueChange={(v) => setField(v as SearchField)}>
        <SelectTrigger className="w-full sm:w-[180px] h-11">
          <SelectValue placeholder="Pesquisar por..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os campos</SelectItem>
          <SelectItem value="nome">Nome</SelectItem>
          <SelectItem value="curso">Curso / Código</SelectItem>
          <SelectItem value="data">Data</SelectItem>
          <SelectItem value="contribuinte">Contribuinte</SelectItem>
        </SelectContent>
      </Select>

      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="pl-10 pr-10 h-11 text-base"
        />
        {query && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClear}
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <Button onClick={handleSearch} className="h-11">
        <Search className="w-4 h-4 mr-2" />
        Pesquisar
      </Button>
    </div>
  );
}