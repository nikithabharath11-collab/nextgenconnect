import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from './AuthContext';

// ---------- Interfaces (same as before, pages don't change) ----------

export interface Connection {
  id: string;
  name: string;
  university: string;
  profileImage: string;
  domain: string[];
  skills: string[];
  compatibility: number;
  isConnected: boolean;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  image?: string;
  skillsRequired: string[];
  members: number;
  maxMembers: number;
  status: 'Active' | 'Completed' | 'Recruiting';
  visibility: 'Public' | 'University Only' | 'Private';
  owner?: string;
}

export interface Event {
  id: string;
  title: string;
  organizer: string;
  description: string;
  image?: string;
  date: string;
  location: string;
  skillsRequired: string[];
  registeredCount: number;
  maxParticipants: number;
  registrationDeadline: string;
  isRegistered: boolean;
}

export interface TravelRoute {
  id: string;
  startLocation: string;
  destination: string;
  date: string;
  time: string;
  transport: 'Car' | 'Train' | 'Bus' | 'Carpool';
  seatsAvailable: number;
  maxSeats: number;
  creatorName: string;
  creatorImage: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderImage: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
}

export interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantImage: string;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
}

export interface Notification {
  id: string;
  type: 'connection' | 'message' | 'event' | 'project';
  title: string;
  description: string;
  timestamp: Date;
  isRead: boolean;
}

interface DataContextType {
  connections: Connection[];
  projects: Project[];
  events: Event[];
  travelRoutes: TravelRoute[];
  conversations: Conversation[];
  messages: Message[];
  notifications: Notification[];
  pendingRequests: Connection[];
  loading: boolean;
  addProject: (project: Omit<Project, 'id'>) => void;
  addEvent: (event: Omit<Event, 'id'>) => void;
  addTravelRoute: (route: Omit<TravelRoute, 'id'>) => void;
  toggleConnection: (userId: string) => void;
  registerForEvent: (eventId: string) => void;
  sendMessage: (conversationId: string, content: string) => void;
  markNotificationAsRead: (notificationId: string) => void;
  acceptConnectionRequest: (userId: string) => void;
  rejectConnectionRequest: (userId: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();

  const [connections, setConnections] = useState<Connection[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [travelRoutes, setTravelRoutes] = useState<TravelRoute[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [pendingRequests, setPendingRequests] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);

  // ---------- Fetch all data when user logs in ----------

  useEffect(() => {
    if (user) {
      fetchAllData();
    } else {
      // Reset state on logout
      setConnections([]);
      setProjects([]);
      setEvents([]);
      setTravelRoutes([]);
      setConversations([]);
      setMessages([]);
      setNotifications([]);
      setPendingRequests([]);
      setLoading(false);
    }
  }, [user?.id]);

  async function fetchAllData() {
    setLoading(true);
    await Promise.all([
      fetchConnections(),
      fetchProjects(),
      fetchEvents(),
      fetchTravelRoutes(),
      fetchConversations(),
      fetchNotifications(),
    ]);
    setLoading(false);
  }

  // ---------- CONNECTIONS ----------

  async function fetchConnections() {
    if (!user) return;

    // Get all profiles except current user
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .neq('id', user.id);

    // Get connection records involving current user
    const { data: connRecords } = await supabase
      .from('connections')
      .select('*')
      .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`);

    const connectionMap = new Map<string, any>();
    (connRecords || []).forEach((c: any) => {
      const otherId = c.requester_id === user.id ? c.receiver_id : c.requester_id;
      connectionMap.set(otherId, c);
    });

    const allConnections: Connection[] = (profiles || []).map((p: any) => {
      const conn = connectionMap.get(p.id);
      const isAccepted = conn?.status === 'accepted';
      return {
        id: p.id,
        name: p.full_name,
        university: p.university || '',
        profileImage: p.profile_image || '',
        domain: p.interests || [],
        skills: p.skills || [],
        compatibility: conn?.compatibility || Math.floor(Math.random() * 20) + 80,
        isConnected: isAccepted,
      };
    });

    // Pending requests = connections where someone else requested to connect with current user
    const pending = (connRecords || [])
      .filter((c: any) => c.receiver_id === user.id && c.status === 'pending')
      .map((c: any) => {
        const profile = (profiles || []).find((p: any) => p.id === c.requester_id);
        return {
          id: c.requester_id,
          name: profile?.full_name || 'Unknown',
          university: profile?.university || '',
          profileImage: profile?.profile_image || '',
          domain: profile?.interests || [],
          skills: profile?.skills || [],
          compatibility: c.compatibility || 85,
          isConnected: false,
        };
      });

    setConnections(allConnections);
    setPendingRequests(pending);
  }

  // ---------- PROJECTS ----------

  async function fetchProjects() {
    const { data } = await supabase
      .from('projects')
      .select('*, profiles:owner_id(full_name)')
      .order('created_at', { ascending: false });

    const mapped: Project[] = (data || []).map((p: any) => ({
      id: p.id,
      title: p.title,
      description: p.description || '',
      image: p.image || '',
      skillsRequired: p.skills_required || [],
      members: p.members || 1,
      maxMembers: p.max_members || 5,
      status: p.status || 'Recruiting',
      visibility: p.visibility || 'Public',
      owner: p.profiles?.full_name || '',
    }));

    setProjects(mapped);
  }

  // ---------- EVENTS ----------

  async function fetchEvents() {
    const { data: eventsData } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });

    // Get registration counts
    const { data: regData } = await supabase
      .from('event_registrations')
      .select('event_id, user_id');

    const regCounts = new Map<string, number>();
    const userRegs = new Set<string>();
    (regData || []).forEach((r: any) => {
      regCounts.set(r.event_id, (regCounts.get(r.event_id) || 0) + 1);
      if (r.user_id === user?.id) {
        userRegs.add(r.event_id);
      }
    });

    const mapped: Event[] = (eventsData || []).map((e: any) => ({
      id: e.id,
      title: e.title,
      organizer: e.organizer || '',
      description: e.description || '',
      image: e.image || '',
      date: e.date,
      location: e.location || '',
      skillsRequired: e.skills_required || [],
      registeredCount: regCounts.get(e.id) || 0,
      maxParticipants: e.max_participants || 100,
      registrationDeadline: e.registration_deadline || '',
      isRegistered: userRegs.has(e.id),
    }));

    setEvents(mapped);
  }

  // ---------- TRAVEL ROUTES ----------

  async function fetchTravelRoutes() {
    const { data } = await supabase
      .from('travel_routes')
      .select('*, profiles:creator_id(full_name, profile_image)')
      .order('date', { ascending: true });

    const mapped: TravelRoute[] = (data || []).map((r: any) => ({
      id: r.id,
      startLocation: r.start_location,
      destination: r.destination,
      date: r.date,
      time: r.time || '',
      transport: r.transport || 'Car',
      seatsAvailable: r.seats_available || 0,
      maxSeats: r.max_seats || 4,
      creatorName: r.profiles?.full_name || '',
      creatorImage: r.profiles?.profile_image || '',
    }));

    setTravelRoutes(mapped);
  }

  // ---------- CONVERSATIONS & MESSAGES ----------

  async function fetchConversations() {
    if (!user) return;

    const { data: convData } = await supabase
      .from('conversations')
      .select('*')
      .or(`participant1_id.eq.${user.id},participant2_id.eq.${user.id}`);

    if (!convData || convData.length === 0) {
      setConversations([]);
      setMessages([]);
      return;
    }

    // Get participant profiles
    const participantIds = convData.map((c: any) =>
      c.participant1_id === user.id ? c.participant2_id : c.participant1_id
    );

    const { data: participantProfiles } = await supabase
      .from('profiles')
      .select('id, full_name, profile_image')
      .in('id', participantIds);

    const profileMap = new Map<string, any>();
    (participantProfiles || []).forEach((p: any) => profileMap.set(p.id, p));

    // Get all messages for these conversations
    const convIds = convData.map((c: any) => c.id);
    const { data: msgData } = await supabase
      .from('messages')
      .select('*')
      .in('conversation_id', convIds)
      .order('created_at', { ascending: true });

    // Map messages
    const allMessages: Message[] = (msgData || []).map((m: any) => {
      const senderProfile = profileMap.get(m.sender_id);
      const isSelf = m.sender_id === user.id;
      return {
        id: m.id,
        conversationId: m.conversation_id,
        senderId: isSelf ? 'me' : m.sender_id,
        senderName: isSelf ? 'You' : (senderProfile?.full_name || 'Unknown'),
        senderImage: isSelf ? '' : (senderProfile?.profile_image || ''),
        content: m.content,
        timestamp: new Date(m.created_at),
        isRead: m.is_read,
      };
    });

    // Map conversations
    const mapped: Conversation[] = convData.map((c: any) => {
      const otherId = c.participant1_id === user.id ? c.participant2_id : c.participant1_id;
      const profile = profileMap.get(otherId);
      const convMessages = allMessages.filter((m) => m.conversationId === c.id);
      const lastMsg = convMessages[convMessages.length - 1];
      const unreadCount = convMessages.filter(
        (m) => m.senderId !== 'me' && !m.isRead
      ).length;

      return {
        id: c.id,
        participantId: otherId,
        participantName: profile?.full_name || 'Unknown',
        participantImage: profile?.profile_image || '',
        lastMessage: lastMsg?.content || '',
        lastMessageTime: lastMsg?.timestamp || new Date(c.created_at),
        unreadCount,
      };
    });

    setConversations(mapped);
    setMessages(allMessages);
  }

  // ---------- NOTIFICATIONS ----------

  async function fetchNotifications() {
    if (!user) return;

    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    const mapped: Notification[] = (data || []).map((n: any) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      description: n.description || '',
      timestamp: new Date(n.created_at),
      isRead: n.is_read,
    }));

    setNotifications(mapped);
  }

  // ---------- MUTATIONS ----------

  const addProject = async (project: Omit<Project, 'id'>) => {
    if (!user) return;

    const { data, error } = await supabase
      .from('projects')
      .insert({
        title: project.title,
        description: project.description,
        image: project.image || '',
        skills_required: project.skillsRequired,
        members: project.members,
        max_members: project.maxMembers,
        status: project.status,
        visibility: project.visibility,
        owner_id: user.id,
      })
      .select('*, profiles:owner_id(full_name)')
      .single();

    if (!error && data) {
      const newProject: Project = {
        id: data.id,
        title: data.title,
        description: data.description || '',
        image: data.image || '',
        skillsRequired: data.skills_required || [],
        members: data.members || 1,
        maxMembers: data.max_members || 5,
        status: data.status || 'Recruiting',
        visibility: data.visibility || 'Public',
        owner: data.profiles?.full_name || user.fullName,
      };
      setProjects((prev) => [newProject, ...prev]);
    }
  };

  const addEvent = async (event: Omit<Event, 'id'>) => {
    const { data, error } = await supabase
      .from('events')
      .insert({
        title: event.title,
        organizer: event.organizer,
        description: event.description,
        image: event.image || '',
        date: event.date,
        location: event.location,
        skills_required: event.skillsRequired,
        max_participants: event.maxParticipants,
        registration_deadline: event.registrationDeadline,
      })
      .select()
      .single();

    if (!error && data) {
      const newEvent: Event = {
        id: data.id,
        title: data.title,
        organizer: data.organizer || '',
        description: data.description || '',
        image: data.image || '',
        date: data.date,
        location: data.location || '',
        skillsRequired: data.skills_required || [],
        registeredCount: 0,
        maxParticipants: data.max_participants || 100,
        registrationDeadline: data.registration_deadline || '',
        isRegistered: false,
      };
      setEvents((prev) => [newEvent, ...prev]);
    }
  };

  const addTravelRoute = async (route: Omit<TravelRoute, 'id'>) => {
    if (!user) return;

    const { data, error } = await supabase
      .from('travel_routes')
      .insert({
        start_location: route.startLocation,
        destination: route.destination,
        date: route.date,
        time: route.time,
        transport: route.transport,
        seats_available: route.seatsAvailable,
        max_seats: route.maxSeats,
        creator_id: user.id,
      })
      .select('*, profiles:creator_id(full_name, profile_image)')
      .single();

    if (!error && data) {
      const newRoute: TravelRoute = {
        id: data.id,
        startLocation: data.start_location,
        destination: data.destination,
        date: data.date,
        time: data.time || '',
        transport: data.transport || 'Car',
        seatsAvailable: data.seats_available || 0,
        maxSeats: data.max_seats || 4,
        creatorName: data.profiles?.full_name || user.fullName,
        creatorImage: data.profiles?.profile_image || '',
      };
      setTravelRoutes((prev) => [newRoute, ...prev]);
    }
  };

  const toggleConnection = async (userId: string) => {
    if (!user) return;

    const conn = connections.find((c) => c.id === userId);
    if (!conn) return;

    if (conn.isConnected) {
      // Disconnect: delete the connection record
      await supabase
        .from('connections')
        .delete()
        .or(`and(requester_id.eq.${user.id},receiver_id.eq.${userId}),and(requester_id.eq.${userId},receiver_id.eq.${user.id})`);
    } else {
      // Send connection request
      await supabase.from('connections').insert({
        requester_id: user.id,
        receiver_id: userId,
        status: 'pending',
        compatibility: conn.compatibility,
      });
    }

    setConnections((prev) =>
      prev.map((c) =>
        c.id === userId ? { ...c, isConnected: !c.isConnected } : c
      )
    );
  };

  const registerForEvent = async (eventId: string) => {
    if (!user) return;

    const event = events.find((e) => e.id === eventId);
    if (!event) return;

    if (event.isRegistered) {
      // Unregister
      await supabase
        .from('event_registrations')
        .delete()
        .eq('event_id', eventId)
        .eq('user_id', user.id);
    } else {
      // Register
      await supabase.from('event_registrations').insert({
        event_id: eventId,
        user_id: user.id,
      });
    }

    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId
          ? {
              ...e,
              isRegistered: !e.isRegistered,
              registeredCount: e.isRegistered
                ? e.registeredCount - 1
                : e.registeredCount + 1,
            }
          : e
      )
    );
  };

  const sendMessage = async (conversationId: string, content: string) => {
    if (!user) return;

    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: user.id,
        content,
        is_read: true,
      })
      .select()
      .single();

    if (!error && data) {
      const newMessage: Message = {
        id: data.id,
        conversationId,
        senderId: 'me',
        senderName: 'You',
        senderImage: '',
        content,
        timestamp: new Date(data.created_at),
        isRead: true,
      };
      setMessages((prev) => [...prev, newMessage]);

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === conversationId
            ? { ...conv, lastMessage: content, lastMessageTime: new Date() }
            : conv
        )
      );
    }
  };

  const markNotificationAsRead = async (notificationId: string) => {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === notificationId ? { ...notif, isRead: true } : notif
      )
    );
  };

  const acceptConnectionRequest = async (userId: string) => {
    if (!user) return;

    await supabase
      .from('connections')
      .update({ status: 'accepted' })
      .eq('requester_id', userId)
      .eq('receiver_id', user.id);

    setPendingRequests((prev) => prev.filter((req) => req.id !== userId));
    setConnections((prev) =>
      prev.map((conn) =>
        conn.id === userId ? { ...conn, isConnected: true } : conn
      )
    );
  };

  const rejectConnectionRequest = async (userId: string) => {
    if (!user) return;

    await supabase
      .from('connections')
      .update({ status: 'rejected' })
      .eq('requester_id', userId)
      .eq('receiver_id', user.id);

    setPendingRequests((prev) => prev.filter((req) => req.id !== userId));
  };

  return (
    <DataContext.Provider
      value={{
        connections,
        projects,
        events,
        travelRoutes,
        conversations,
        messages,
        notifications,
        pendingRequests,
        loading,
        addProject,
        addEvent,
        addTravelRoute,
        toggleConnection,
        registerForEvent,
        sendMessage,
        markNotificationAsRead,
        acceptConnectionRequest,
        rejectConnectionRequest,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
