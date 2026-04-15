import { useState, useMemo, useCallback } from 'react';
import { ChevronDown, ChevronRight, Search, Check, CheckSquare, Square, Filter, LayoutGrid, List, X } from 'lucide-react';

// Types
interface Account {
  id: string;
  number: string;
  name: string;
  description?: string;
}

interface AccountGroup {
  id: string;
  range: string;
  name: string;
  accounts: Account[];
}

interface AccountClass {
  id: string;
  number: string;
  name: string;
  color: string;
  groups: AccountGroup[];
}

// Sample data based on DATEV SKR 04
const chartOfAccounts: AccountClass[] = [
  {
    id: '0',
    number: '0',
    name: 'Anlagevermögen',
    color: 'bg-blue-500',
    groups: [
      {
        id: '0-immat',
        range: '0100-0199',
        name: 'Immaterielle Vermögensgegenstände',
        accounts: [
          { id: '0100', number: '0100', name: 'Entgeltlich erworbene Konzessionen, gewerbliche Schutzrechte', description: 'Intangible assets acquired for consideration' },
          { id: '0110', number: '0110', name: 'Konzessionen', description: 'Concessions' },
          { id: '0120', number: '0120', name: 'Gewerbliche Schutzrechte', description: 'Industrial property rights' },
          { id: '0130', number: '0130', name: 'Ähnliche Rechte und Werte', description: 'Similar rights and values' },
          { id: '0135', number: '0135', name: 'EDV-Software', description: 'Computer software' },
          { id: '0140', number: '0140', name: 'Lizenzen an gewerblichen Schutzrechten', description: 'Licenses for industrial property rights' },
          { id: '0150', number: '0150', name: 'Geschäfts- oder Firmenwert', description: 'Goodwill' },
        ]
      },
      {
        id: '0-sach',
        range: '0200-0499',
        name: 'Sachanlagen',
        accounts: [
          { id: '0200', number: '0200', name: 'Grundstücke, grundstücksgleiche Rechte und Bauten', description: 'Land, equivalent rights and buildings' },
          { id: '0210', number: '0210', name: 'Grundstücksgleiche Rechte ohne Bauten', description: 'Land rights without buildings' },
          { id: '0215', number: '0215', name: 'Unbebaute Grundstücke', description: 'Undeveloped land' },
          { id: '0230', number: '0230', name: 'Bauten auf eigenen Grundstücken', description: 'Buildings on own land' },
          { id: '0400', number: '0400', name: 'Technische Anlagen und Maschinen', description: 'Technical equipment and machinery' },
          { id: '0420', number: '0420', name: 'Technische Anlagen', description: 'Technical equipment' },
          { id: '0440', number: '0440', name: 'Maschinen', description: 'Machinery' },
          { id: '0500', number: '0500', name: 'Andere Anlagen, Betriebs- und Geschäftsausstattung', description: 'Other equipment, operating and office equipment' },
          { id: '0520', number: '0520', name: 'Pkw', description: 'Passenger vehicles' },
          { id: '0540', number: '0540', name: 'Lkw', description: 'Trucks' },
        ]
      },
      {
        id: '0-finanz',
        range: '0800-0999',
        name: 'Finanzanlagen',
        accounts: [
          { id: '0800', number: '0800', name: 'Anteile an verbundenen Unternehmen', description: 'Shares in affiliated companies' },
          { id: '0820', number: '0820', name: 'Beteiligungen', description: 'Participations' },
          { id: '0900', number: '0900', name: 'Wertpapiere des Anlagevermögens', description: 'Securities held as fixed assets' },
          { id: '0930', number: '0930', name: 'Übrige sonstige Ausleihungen', description: 'Other loans' },
        ]
      }
    ]
  },
  {
    id: '1',
    number: '1',
    name: 'Umlaufvermögen',
    color: 'bg-emerald-500',
    groups: [
      {
        id: '1-vorrat',
        range: '1000-1199',
        name: 'Vorräte',
        accounts: [
          { id: '1000', number: '1000', name: 'Roh-, Hilfs- und Betriebsstoffe', description: 'Raw materials, supplies' },
          { id: '1040', number: '1040', name: 'Unfertige Erzeugnisse', description: 'Work in progress' },
          { id: '1100', number: '1100', name: 'Fertige Erzeugnisse und Waren', description: 'Finished goods and merchandise' },
        ]
      },
      {
        id: '1-ford',
        range: '1200-1499',
        name: 'Forderungen und sonstige Vermögensgegenstände',
        accounts: [
          { id: '1200', number: '1200', name: 'Forderungen aus Lieferungen und Leistungen', description: 'Trade receivables' },
          { id: '1300', number: '1300', name: 'Sonstige Vermögensgegenstände', description: 'Other receivables' },
          { id: '1400', number: '1400', name: 'Abziehbare Vorsteuer', description: 'Deductible input VAT' },
        ]
      },
      {
        id: '1-kasse',
        range: '1600-1899',
        name: 'Kassenbestand, Guthaben bei Kreditinstituten',
        accounts: [
          { id: '1600', number: '1600', name: 'Kasse', description: 'Cash' },
          { id: '1700', number: '1700', name: 'Bank (Postbank)', description: 'Bank (Postbank)' },
          { id: '1800', number: '1800', name: 'Bank', description: 'Bank' },
        ]
      }
    ]
  },
  {
    id: '2',
    number: '2',
    name: 'Eigenkapital',
    color: 'bg-violet-500',
    groups: [
      {
        id: '2-kapital',
        range: '2000-2099',
        name: 'Kapital',
        accounts: [
          { id: '2000', number: '2000', name: 'Festkapital', description: 'Fixed capital' },
          { id: '2010', number: '2010', name: 'Variables Kapital', description: 'Variable capital' },
        ]
      },
      {
        id: '2-privat',
        range: '2100-2499',
        name: 'Privat',
        accounts: [
          { id: '2100', number: '2100', name: 'Privatentnahmen allgemein', description: 'Private withdrawals general' },
          { id: '2180', number: '2180', name: 'Privateinlagen', description: 'Private deposits' },
        ]
      },
      {
        id: '2-rueckl',
        range: '2900-2999',
        name: 'Gezeichnetes Kapital / Rücklagen',
        accounts: [
          { id: '2900', number: '2900', name: 'Gezeichnetes Kapital', description: 'Subscribed capital' },
          { id: '2920', number: '2920', name: 'Kapitalrücklage', description: 'Capital reserves' },
          { id: '2960', number: '2960', name: 'Andere Gewinnrücklagen', description: 'Other revenue reserves' },
        ]
      }
    ]
  },
  {
    id: '3',
    number: '3',
    name: 'Fremdkapital',
    color: 'bg-amber-500',
    groups: [
      {
        id: '3-rueckst',
        range: '3000-3099',
        name: 'Rückstellungen',
        accounts: [
          { id: '3000', number: '3000', name: 'Rückstellungen für Pensionen', description: 'Provisions for pensions' },
          { id: '3020', number: '3020', name: 'Steuerrückstellungen', description: 'Tax provisions' },
          { id: '3070', number: '3070', name: 'Sonstige Rückstellungen', description: 'Other provisions' },
        ]
      },
      {
        id: '3-verbind',
        range: '3100-3899',
        name: 'Verbindlichkeiten',
        accounts: [
          { id: '3100', number: '3100', name: 'Anleihen, nicht konvertibel', description: 'Bonds, non-convertible' },
          { id: '3150', number: '3150', name: 'Verbindlichkeiten gegenüber Kreditinstituten', description: 'Liabilities to banks' },
          { id: '3300', number: '3300', name: 'Verbindlichkeiten aus Lieferungen und Leistungen', description: 'Trade payables' },
          { id: '3800', number: '3800', name: 'Umsatzsteuer', description: 'Output VAT' },
        ]
      }
    ]
  },
  {
    id: '4',
    number: '4',
    name: 'Betriebliche Erträge',
    color: 'bg-green-500',
    groups: [
      {
        id: '4-umsatz',
        range: '4000-4499',
        name: 'Umsatzerlöse',
        accounts: [
          { id: '4000', number: '4000', name: 'Umsatzerlöse', description: 'Sales revenues' },
          { id: '4100', number: '4100', name: 'Steuerfreie Umsätze § 4 Nr. 8 ff. UStG', description: 'Tax-exempt revenues' },
          { id: '4120', number: '4120', name: 'Steuerfreie Umsätze nach § 4 Nr. 1a UStG', description: 'Export revenues' },
          { id: '4300', number: '4300', name: 'Erlöse 7 % USt', description: 'Revenues 7% VAT' },
          { id: '4400', number: '4400', name: 'Erlöse 19 % USt', description: 'Revenues 19% VAT' },
        ]
      },
      {
        id: '4-sonst',
        range: '4800-4999',
        name: 'Sonstige betriebliche Erträge',
        accounts: [
          { id: '4830', number: '4830', name: 'Sonstige betriebliche Erträge', description: 'Other operating income' },
          { id: '4840', number: '4840', name: 'Erträge aus der Währungsumrechnung', description: 'Currency translation gains' },
        ]
      }
    ]
  },
  {
    id: '5',
    number: '5',
    name: 'Materialaufwand',
    color: 'bg-red-400',
    groups: [
      {
        id: '5-material',
        range: '5000-5199',
        name: 'Material- und Stoffverbrauch',
        accounts: [
          { id: '5000', number: '5000', name: 'Aufwendungen für Roh-, Hilfs- und Betriebsstoffe', description: 'Expenses for raw materials' },
          { id: '5100', number: '5100', name: 'Einkauf Roh-, Hilfs- und Betriebsstoffe', description: 'Purchase of raw materials' },
        ]
      },
      {
        id: '5-waren',
        range: '5200-5599',
        name: 'Wareneingang',
        accounts: [
          { id: '5200', number: '5200', name: 'Wareneingang', description: 'Goods received' },
          { id: '5300', number: '5300', name: 'Wareneingang 7 % Vorsteuer', description: 'Goods received 7% input VAT' },
          { id: '5400', number: '5400', name: 'Wareneingang 19 % Vorsteuer', description: 'Goods received 19% input VAT' },
        ]
      }
    ]
  },
  {
    id: '6',
    number: '6',
    name: 'Personalaufwand / Sonstige Aufwendungen',
    color: 'bg-orange-500',
    groups: [
      {
        id: '6-personal',
        range: '6000-6199',
        name: 'Personalaufwand',
        accounts: [
          { id: '6000', number: '6000', name: 'Löhne und Gehälter', description: 'Wages and salaries' },
          { id: '6010', number: '6010', name: 'Löhne', description: 'Wages' },
          { id: '6020', number: '6020', name: 'Gehälter', description: 'Salaries' },
          { id: '6100', number: '6100', name: 'Soziale Abgaben und Aufwendungen', description: 'Social security contributions' },
        ]
      },
      {
        id: '6-abschr',
        range: '6200-6299',
        name: 'Abschreibungen',
        accounts: [
          { id: '6200', number: '6200', name: 'Abschreibungen auf immaterielle Vermögensgegenstände', description: 'Depreciation on intangible assets' },
          { id: '6220', number: '6220', name: 'Abschreibungen auf Sachanlagen', description: 'Depreciation on tangible assets' },
        ]
      },
      {
        id: '6-sonst',
        range: '6300-6899',
        name: 'Sonstige betriebliche Aufwendungen',
        accounts: [
          { id: '6300', number: '6300', name: 'Sonstige betriebliche Aufwendungen', description: 'Other operating expenses' },
          { id: '6310', number: '6310', name: 'Miete (unbewegliche Wirtschaftsgüter)', description: 'Rent (immovable assets)' },
          { id: '6400', number: '6400', name: 'Versicherungen', description: 'Insurance' },
          { id: '6500', number: '6500', name: 'Fahrzeugkosten', description: 'Vehicle costs' },
          { id: '6600', number: '6600', name: 'Werbekosten', description: 'Advertising costs' },
          { id: '6800', number: '6800', name: 'Porto', description: 'Postage' },
          { id: '6805', number: '6805', name: 'Telefon', description: 'Telephone' },
        ]
      }
    ]
  },
  {
    id: '7',
    number: '7',
    name: 'Finanzerträge und -aufwendungen',
    color: 'bg-cyan-500',
    groups: [
      {
        id: '7-beteil',
        range: '7000-7099',
        name: 'Erträge aus Beteiligungen',
        accounts: [
          { id: '7000', number: '7000', name: 'Erträge aus Beteiligungen', description: 'Income from participations' },
        ]
      },
      {
        id: '7-zinsen',
        range: '7100-7399',
        name: 'Zinsen und ähnliche Erträge/Aufwendungen',
        accounts: [
          { id: '7100', number: '7100', name: 'Sonstige Zinsen und ähnliche Erträge', description: 'Other interest income' },
          { id: '7300', number: '7300', name: 'Zinsen und ähnliche Aufwendungen', description: 'Interest expenses' },
        ]
      },
      {
        id: '7-steuer',
        range: '7600-7699',
        name: 'Steuern vom Einkommen und Ertrag',
        accounts: [
          { id: '7600', number: '7600', name: 'Körperschaftsteuer', description: 'Corporate income tax' },
          { id: '7610', number: '7610', name: 'Gewerbesteuer', description: 'Trade tax' },
        ]
      }
    ]
  }
];

// Checkbox component
const Checkbox = ({ checked, indeterminate, onChange, className = '' }: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  className?: string;
}) => {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onChange(); }}
      className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-150 ${
        checked || indeterminate
          ? 'bg-blue-600 border-blue-600 text-white'
          : 'border-gray-300 hover:border-gray-400 bg-white'
      } ${className}`}
    >
      {checked && <Check size={14} strokeWidth={3} />}
      {indeterminate && !checked && <div className="w-2.5 h-0.5 bg-white rounded" />}
    </button>
  );
};

// Account row component
const AccountRow = ({
  account,
  isSelected,
  onToggle,
  searchQuery
}: {
  account: Account;
  isSelected: boolean;
  onToggle: () => void;
  searchQuery: string;
}) => {
  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? <mark key={i} className="bg-yellow-200 rounded px-0.5">{part}</mark> : part
    );
  };

  return (
    <div
      className={`group flex items-center gap-4 px-4 py-3 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors cursor-pointer ${
        isSelected ? 'bg-blue-50 hover:bg-blue-100' : ''
      }`}
      onClick={onToggle}
    >
      <Checkbox checked={isSelected} onChange={onToggle} />
      <div className="w-20 font-mono text-sm font-medium text-gray-700">
        {highlightText(account.number, searchQuery)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm text-gray-900 truncate">
          {highlightText(account.name, searchQuery)}
        </div>
        {account.description && (
          <div className="text-xs text-gray-500 truncate mt-0.5">
            {highlightText(account.description, searchQuery)}
          </div>
        )}
      </div>
      <div className={`opacity-0 group-hover:opacity-100 transition-opacity text-xs px-2 py-1 rounded-full ${
        isSelected ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
      }`}>
        {isSelected ? 'Active' : 'Click to activate'}
      </div>
    </div>
  );
};

// Group card component
const GroupCard = ({
  group,
  classColor,
  isExpanded,
  onToggle,
  selectedAccounts,
  onToggleAccount,
  onToggleAll,
  searchQuery
}: {
  group: AccountGroup;
  classColor: string;
  isExpanded: boolean;
  onToggle: () => void;
  selectedAccounts: Set<string>;
  onToggleAccount: (id: string) => void;
  onToggleAll: (ids: string[], select: boolean) => void;
  searchQuery: string;
}) => {
  const accountIds = group.accounts.map(a => a.id);
  const selectedCount = accountIds.filter(id => selectedAccounts.has(id)).length;
  const allSelected = selectedCount === accountIds.length;
  const someSelected = selectedCount > 0 && selectedCount < accountIds.length;

  return (
    <div className={`rounded-xl border border-gray-200 overflow-hidden transition-all duration-200 ${
      isExpanded ? 'shadow-md' : 'hover:shadow-sm'
    }`}>
      <div
        className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${
          isExpanded ? 'bg-gray-50' : 'bg-white hover:bg-gray-50'
        }`}
        onClick={onToggle}
      >
        <Checkbox
          checked={allSelected}
          indeterminate={someSelected}
          onChange={() => onToggleAll(accountIds, !allSelected)}
        />
        <div className={`w-1 h-8 rounded-full ${classColor}`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
              {group.range}
            </span>
            <h3 className="font-medium text-gray-900 truncate">{group.name}</h3>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {selectedCount > 0 && (
            <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
              {selectedCount} selected
            </span>
          )}
          <span className="text-sm text-gray-500">{group.accounts.length} accounts</span>
          <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
            <ChevronDown size={20} className="text-gray-400" />
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-gray-200 bg-white">
          {group.accounts.map(account => (
            <AccountRow
              key={account.id}
              account={account}
              isSelected={selectedAccounts.has(account.id)}
              onToggle={() => onToggleAccount(account.id)}
              searchQuery={searchQuery}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Class tab/pill component
const ClassPill = ({
  accountClass,
  isActive,
  onClick,
  selectedCount,
  totalCount
}: {
  accountClass: AccountClass;
  isActive: boolean;
  onClick: () => void;
  selectedCount: number;
  totalCount: number;
}) => {
  return (
    <button
      onClick={onClick}
      className={`relative flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
        isActive
          ? 'bg-gray-900 text-white shadow-lg'
          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
      }`}
    >
      <div className={`w-3 h-3 rounded-full ${accountClass.color} ${isActive ? 'ring-2 ring-white ring-offset-1' : ''}`} />
      <span className="font-mono">{accountClass.number}</span>
      <span className="hidden sm:inline truncate max-w-[120px]">{accountClass.name}</span>
      {selectedCount > 0 && (
        <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs font-bold ${
          isActive ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-700'
        }`}>
          {selectedCount}
        </span>
      )}
    </button>
  );
};

// View mode toggle
const ViewToggle = ({ view, setView }: { view: 'cards' | 'list'; setView: (v: 'cards' | 'list') => void }) => (
  <div className="flex items-center bg-gray-100 rounded-lg p-1">
    <button
      onClick={() => setView('cards')}
      className={`p-2 rounded-md transition-colors ${view === 'cards' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
    >
      <LayoutGrid size={18} />
    </button>
    <button
      onClick={() => setView('list')}
      className={`p-2 rounded-md transition-colors ${view === 'list' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
    >
      <List size={18} />
    </button>
  </div>
);

// Main component
export default function ChartOfAccountsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeClass, setActiveClass] = useState<string | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [selectedAccounts, setSelectedAccounts] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards');

  // Filter data based on search
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) {
      return activeClass
        ? chartOfAccounts.filter(c => c.id === activeClass)
        : chartOfAccounts;
    }

    const query = searchQuery.toLowerCase();
    const filtered: AccountClass[] = [];

    for (const cls of chartOfAccounts) {
      if (activeClass && cls.id !== activeClass) continue;

      const filteredGroups: AccountGroup[] = [];
      for (const group of cls.groups) {
        const filteredAccounts = group.accounts.filter(
          account =>
            account.number.toLowerCase().includes(query) ||
            account.name.toLowerCase().includes(query) ||
            account.description?.toLowerCase().includes(query)
        );
        if (filteredAccounts.length > 0) {
          filteredGroups.push({ ...group, accounts: filteredAccounts });
        }
      }
      if (filteredGroups.length > 0) {
        filtered.push({ ...cls, groups: filteredGroups });
      }
    }
    return filtered;
  }, [searchQuery, activeClass]);

  // Auto-expand groups when searching
  useMemo(() => {
    if (searchQuery.trim()) {
      const groupIds = new Set<string>();
      filteredData.forEach(cls => {
        cls.groups.forEach(group => {
          groupIds.add(group.id);
        });
      });
      setExpandedGroups(groupIds);
    }
  }, [searchQuery, filteredData]);

  const toggleGroup = useCallback((groupId: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  }, []);

  const toggleAccount = useCallback((accountId: string) => {
    setSelectedAccounts(prev => {
      const next = new Set(prev);
      if (next.has(accountId)) {
        next.delete(accountId);
      } else {
        next.add(accountId);
      }
      return next;
    });
  }, []);

  const toggleMultipleAccounts = useCallback((ids: string[], select: boolean) => {
    setSelectedAccounts(prev => {
      const next = new Set(prev);
      ids.forEach(id => {
        if (select) {
          next.add(id);
        } else {
          next.delete(id);
        }
      });
      return next;
    });
  }, []);

  // Stats
  const stats = useMemo(() => {
    let totalAccounts = 0;
    const perClass: Record<string, { selected: number; total: number }> = {};

    chartOfAccounts.forEach(cls => {
      let classTotal = 0;
      let classSelected = 0;
      cls.groups.forEach(group => {
        classTotal += group.accounts.length;
        group.accounts.forEach(account => {
          if (selectedAccounts.has(account.id)) classSelected++;
        });
      });
      totalAccounts += classTotal;
      perClass[cls.id] = { selected: classSelected, total: classTotal };
    });

    return { totalAccounts, perClass, selectedTotal: selectedAccounts.size };
  }, [selectedAccounts]);

  const clearSearch = () => {
    setSearchQuery('');
    setExpandedGroups(new Set());
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Chart of Accounts</h1>
              <p className="text-sm text-gray-500">DATEV SKR 04</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-600">
                <span className="font-semibold text-blue-600">{stats.selectedTotal}</span>
                <span className="text-gray-400"> / {stats.totalAccounts} accounts active</span>
              </div>
              {stats.selectedTotal > 0 && (
                <button
                  onClick={() => setSelectedAccounts(new Set())}
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Search & Filters Bar */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search by account number or name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
              />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            {/* View toggle */}
            <ViewToggle view={viewMode} setView={setViewMode} />

            {/* Quick filters */}
            <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
              <Filter size={18} />
              <span className="text-sm font-medium">Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* Class Navigation Pills */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
            <button
              onClick={() => setActiveClass(null)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${
                activeClass === null
                  ? 'bg-gray-900 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              All Classes
              {stats.selectedTotal > 0 && (
                <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs font-bold ${
                  activeClass === null ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-700'
                }`}>
                  {stats.selectedTotal}
                </span>
              )}
            </button>
            {chartOfAccounts.map(cls => (
              <ClassPill
                key={cls.id}
                accountClass={cls}
                isActive={activeClass === cls.id}
                onClick={() => setActiveClass(activeClass === cls.id ? null : cls.id)}
                selectedCount={stats.perClass[cls.id]?.selected || 0}
                totalCount={stats.perClass[cls.id]?.total || 0}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {filteredData.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <Search size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">No accounts found</h3>
            <p className="text-gray-500">Try adjusting your search or filters</p>
            <button
              onClick={clearSearch}
              className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
            >
              Clear search
            </button>
          </div>
        ) : viewMode === 'cards' ? (
          // Card view - grouped by class
          <div className="space-y-8">
            {filteredData.map(cls => (
              <section key={cls.id}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-4 h-4 rounded-full ${cls.color}`} />
                  <h2 className="text-lg font-semibold text-gray-900">
                    <span className="font-mono mr-2">{cls.number}</span>
                    {cls.name}
                  </h2>
                  <span className="text-sm text-gray-500">
                    ({cls.groups.reduce((sum, g) => sum + g.accounts.length, 0)} accounts)
                  </span>
                </div>
                <div className="space-y-3">
                  {cls.groups.map(group => (
                    <GroupCard
                      key={group.id}
                      group={group}
                      classColor={cls.color}
                      isExpanded={expandedGroups.has(group.id)}
                      onToggle={() => toggleGroup(group.id)}
                      selectedAccounts={selectedAccounts}
                      onToggleAccount={toggleAccount}
                      onToggleAll={toggleMultipleAccounts}
                      searchQuery={searchQuery}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          // List view - flat table
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="grid grid-cols-[auto_80px_1fr_120px] gap-4 px-4 py-3 bg-gray-50 border-b border-gray-200 text-sm font-medium text-gray-500">
              <div className="w-5" />
              <div>Number</div>
              <div>Account Name</div>
              <div className="text-right">Status</div>
            </div>
            <div className="divide-y divide-gray-100">
              {filteredData.flatMap(cls =>
                cls.groups.flatMap(group =>
                  group.accounts.map(account => (
                    <div
                      key={account.id}
                      onClick={() => toggleAccount(account.id)}
                      className={`grid grid-cols-[auto_80px_1fr_120px] gap-4 px-4 py-3 items-center cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedAccounts.has(account.id) ? 'bg-blue-50 hover:bg-blue-100' : ''
                      }`}
                    >
                      <Checkbox
                        checked={selectedAccounts.has(account.id)}
                        onChange={() => toggleAccount(account.id)}
                      />
                      <div className="font-mono text-sm font-medium text-gray-700">
                        {account.number}
                      </div>
                      <div>
                        <div className="text-sm text-gray-900 flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${cls.color}`} />
                          {account.name}
                        </div>
                        {account.description && (
                          <div className="text-xs text-gray-500 ml-4">{account.description}</div>
                        )}
                      </div>
                      <div className="text-right">
                        {selectedAccounts.has(account.id) ? (
                          <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                            Active
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">Inactive</span>
                        )}
                      </div>
                    </div>
                  ))
                )
              )}
            </div>
          </div>
        )}
      </main>

      {/* Selection Summary Footer */}
      {selectedAccounts.size > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <CheckSquare className="text-blue-600" size={20} />
                  <span className="font-semibold text-gray-900">{selectedAccounts.size} accounts selected</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  {Object.entries(stats.perClass)
                    .filter(([_, { selected }]) => selected > 0)
                    .map(([classId, { selected }]) => {
                      const cls = chartOfAccounts.find(c => c.id === classId);
                      return (
                        <span key={classId} className="flex items-center gap-1">
                          <span className={`w-2 h-2 rounded-full ${cls?.color}`} />
                          {selected}
                        </span>
                      );
                    })}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedAccounts(new Set())}
                  className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium"
                >
                  Cancel
                </button>
                <button className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
                  Apply Selection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
