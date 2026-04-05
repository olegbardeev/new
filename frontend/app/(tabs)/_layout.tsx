import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

function TabBarIcon(props) {
  return <Ionicons size={props.size || 24} {...props} />;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#1976D2',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: function(iconProps) {
            return <TabBarIcon name="home" color={iconProps.color} size={iconProps.size} />;
          },
        }}
      />
      <Tabs.Screen
        name="flights"
        options={{
          title: 'Flights',
          tabBarIcon: function(iconProps) {
            return <TabBarIcon name="airplane" color={iconProps.color} size={iconProps.size} />;
          },
        }}
      />
      <Tabs.Screen
        name="hotels"
        options={{
          title: 'Hotels',
          tabBarIcon: function(iconProps) {
            return <TabBarIcon name="bed" color={iconProps.color} size={iconProps.size} />;
          },
        }}
      />
      <Tabs.Screen
        name="deals"
        options={{
          title: 'Deals',
          tabBarIcon: function(iconProps) {
            return <TabBarIcon name="pricetag" color={iconProps.color} size={iconProps.size} />;
          },
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarIcon: function(iconProps) {
            return <TabBarIcon name="ellipsis-horizontal" color={iconProps.color} size={iconProps.size} />;
          },
        }}
      />
    </Tabs>
  );
}
