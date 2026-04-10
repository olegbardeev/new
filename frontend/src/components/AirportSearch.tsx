import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';

var API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL ||
              process.env.EXPO_PUBLIC_BACKEND_URL || '';

type AirportResult = {
  code: string;
  name: string;
  country: string;
  type: string;
  display: string;
};

type Props = {
  value: string;
  displayValue: string;
  onSelect: (code: string, displayName: string) => void;
  placeholder: string;
  icon: string;
  style?: any;
};

export default function AirportSearch({ value, displayValue, onSelect, placeholder, icon, style }: Props) {
  var [query, setQuery] = useState(displayValue || value || '');
  var [results, setResults] = useState<AirportResult[]>([]);
  var [showDropdown, setShowDropdown] = useState(false);
  var [isSelected, setIsSelected] = useState(!!value);
  var debounceRef = useRef<any>(null);

  var search = useCallback(function(term: string) {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(async function() {
      if (term.length < 1) {
        setResults([]);
        setShowDropdown(false);
        return;
      }
      try {
        var resp = await fetch(`${API_URL}/api/flights/autocomplete?term=${encodeURIComponent(term)}&locale=en`);
        if (resp.ok) {
          var data = await resp.json();
          setResults(data);
          setShowDropdown(data.length > 0);
        }
      } catch (err) {
        console.error('Autocomplete error:', err);
      }
    }, 300);
  }, []);

  function handleTextChange(text: string) {
    setQuery(text);
    setIsSelected(false);
    onSelect('', '');
    search(text);
  }

  function handleSelect(item: AirportResult) {
    var displayText = `${item.name} (${item.code})`;
    setQuery(displayText);
    setIsSelected(true);
    setShowDropdown(false);
    setResults([]);
    onSelect(item.code, displayText);
    Keyboard.dismiss();
  }

  function handleFocus() {
    if (isSelected && query) {
      // User taps on already-selected field - show the text for editing
    }
    if (results.length > 0) {
      setShowDropdown(true);
    }
  }

  function handleClear() {
    setQuery('');
    setIsSelected(false);
    setShowDropdown(false);
    setResults([]);
    onSelect('', '');
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.inputRow}>
        <Ionicons name={icon as any} size={20} color="#1976D2" />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="rgba(0,0,0,0.4)"
          value={query}
          onChangeText={handleTextChange}
          onFocus={handleFocus}
          autoCapitalize="words"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={handleClear} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="close-circle" size={18} color="#bbb" />
          </TouchableOpacity>
        )}
      </View>
      {showDropdown && results.length > 0 && (
        <View style={styles.dropdown}>
          {results.map(function(item, index) {
            return (
              <TouchableOpacity
                key={item.code + index}
                style={[styles.dropdownItem, index < results.length - 1 && styles.dropdownBorder]}
                onPress={function() { handleSelect(item); }}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={item.type === 'airport' ? 'airplane' : 'location'}
                  size={16}
                  color="#1976D2"
                  style={styles.itemIcon}
                />
                <View style={styles.itemText}>
                  <Text style={styles.itemCity}>{item.name}</Text>
                  <Text style={styles.itemMeta}>
                    {item.code} {item.country ? `· ${item.country}` : ''}
                  </Text>
                </View>
                <Text style={styles.itemCode}>{item.code}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}

var styles = StyleSheet.create({
  container: {
    zIndex: 100,
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
    outlineStyle: 'none',
  },
  dropdown: {
    backgroundColor: '#fff',
    borderRadius: 14,
    marginTop: 4,
    shadowColor: '#1976D2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(25, 118, 210, 0.08)',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  dropdownBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  itemIcon: {
    marginRight: 10,
  },
  itemText: {
    flex: 1,
  },
  itemCity: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  itemMeta: {
    fontSize: 12,
    color: '#888',
    marginTop: 1,
  },
  itemCode: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1976D2',
    marginLeft: 8,
  },
});
