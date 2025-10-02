import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageSquare, Send, Users, Eye, EyeOff, Volume2, VolumeX } from 'lucide-react';
import { ChatMessage } from '@/lib/gameState';

interface ChatSystemProps {
  messages: ChatMessage[];
  onMessageSend: (message: string, type?: string, target?: string) => void;
  userRole: 'dm' | 'player';
}

export const ChatSystem: React.FC<ChatSystemProps> = ({ messages, onMessageSend, userRole }) => {
  const [newMessage, setNewMessage] = useState('');
  const [activeChannel, setActiveChannel] = useState<'ic' | 'ooc' | 'dm'>('ic');
  const [whisperTarget, setWhisperTarget] = useState('');
  const [showTimestamps, setShowTimestamps] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [fontSize, setFontSize] = useState('sm');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Mock player list for whispers
  const players = ['Jugador1', 'Jugador2', 'Jugador3', 'DM'];

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Play sound for new messages
  useEffect(() => {
    if (soundEnabled && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.type === 'dice') {
        // Different sound for dice rolls
        playSound('dice');
      } else if (lastMessage.type === 'whisper') {
        playSound('whisper');
      } else {
        playSound('message');
      }
    }
  }, [messages, soundEnabled]);

  const playSound = (type: 'message' | 'dice' | 'whisper') => {
    // In a real implementation, you would play actual sound files
    if (type === 'dice') {
      console.log('🎲 Dice roll sound');
    } else if (type === 'whisper') {
      console.log('🤫 Whisper sound');
    } else {
      console.log('💬 Message sound');
    }
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    let messageType = 'chat';
    let processedMessage = newMessage;
    let target = undefined;

    // Handle whispers
    if (newMessage.startsWith('/w ') || newMessage.startsWith('/whisper ')) {
      const parts = newMessage.split(' ');
      if (parts.length >= 3) {
        target = parts[1];
        processedMessage = parts.slice(2).join(' ');
        messageType = 'whisper';
      }
    }
    // Handle dice rolls
    else if (newMessage.startsWith('/roll ') || newMessage.startsWith('/r ')) {
      const diceExpression = newMessage.replace(/^\/r(oll)?\s+/, '');
      // This would integrate with the dice roller
      processedMessage = `🎲 ${diceExpression}`;
      messageType = 'dice';
    }
    // Handle system commands
    else if (newMessage.startsWith('/')) {
      messageType = 'system';
    }

    onMessageSend(processedMessage, messageType, target);
    setNewMessage('');
    inputRef.current?.focus();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getMessageColor = (message: ChatMessage) => {
    switch (message.type) {
      case 'dice':
        return 'text-purple-300';
      case 'system':
        return 'text-yellow-300';
      case 'whisper':
        return 'text-pink-300';
      default:
        switch (message.channel) {
          case 'ooc':
            return 'text-blue-300';
          case 'dm':
            return 'text-red-300';
          default:
            return 'text-white';
        }
    }
  };

  const getChannelBadge = (message: ChatMessage) => {
    if (message.type === 'whisper') {
      return <Badge variant="secondary" className="text-xs bg-pink-600">Susurro</Badge>;
    }
    if (message.type === 'dice') {
      return <Badge variant="secondary" className="text-xs bg-purple-600">Dados</Badge>;
    }
    if (message.type === 'system') {
      return <Badge variant="secondary" className="text-xs bg-yellow-600">Sistema</Badge>;
    }
    
    switch (message.channel) {
      case 'ooc':
        return <Badge variant="secondary" className="text-xs bg-blue-600">OOC</Badge>;
      case 'dm':
        return <Badge variant="secondary" className="text-xs bg-red-600">DM</Badge>;
      default:
        return <Badge variant="secondary" className="text-xs bg-green-600">IC</Badge>;
    }
  };

  const filteredMessages = messages.filter(message => {
    if (userRole === 'dm') return true; // DM sees all messages
    if (message.channel === 'dm') return false; // Players don't see DM-only messages
    if (message.type === 'whisper') {
      return message.user === 'Jugador' || message.target === 'Jugador'; // Only see whispers to/from you
    }
    return true;
  });

  return (
    <div className="h-full bg-slate-800/20 flex flex-col">
      <Card className="flex-1 bg-slate-800/50 border-purple-500/20 flex flex-col">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-white">
              <MessageSquare className="h-5 w-5 text-purple-400" />
              Chat del Juego
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowTimestamps(!showTimestamps)}
                className="text-slate-400 hover:text-white"
              >
                {showTimestamps ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="text-slate-400 hover:text-white"
              >
                {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </Button>
            </div>
          </div>
          
          <Tabs value={activeChannel} onValueChange={(value) => setActiveChannel(value as 'ic' | 'ooc' | 'dm')}>
            <TabsList className="bg-slate-700/50 w-full">
              <TabsTrigger value="ic" className="text-white flex-1">
                En Personaje
              </TabsTrigger>
              <TabsTrigger value="ooc" className="text-white flex-1">
                Fuera de Personaje
              </TabsTrigger>
              {userRole === 'dm' && (
                <TabsTrigger value="dm" className="text-white flex-1">
                  Solo DM
                </TabsTrigger>
              )}
            </TabsList>
          </Tabs>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-4 pt-0">
          {/* Messages Area */}
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-2">
              {filteredMessages.length === 0 ? (
                <div className="text-center text-slate-400 py-8">
                  <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No hay mensajes aún</p>
                  <p className="text-sm">¡Comienza la conversación!</p>
                </div>
              ) : (
                filteredMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`p-2 rounded-lg bg-slate-700/30 ${fontSize === 'sm' ? 'text-sm' : fontSize === 'lg' ? 'text-lg' : 'text-base'}`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-purple-400">
                        {message.user}
                      </span>
                      {getChannelBadge(message)}
                      {message.target && (
                        <span className="text-xs text-slate-400">
                          → {message.target}
                        </span>
                      )}
                      {showTimestamps && (
                        <span className="text-xs text-slate-500 ml-auto">
                          {message.timestamp}
                        </span>
                      )}
                    </div>
                    <div className={getMessageColor(message)}>
                      {message.content}
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="mt-4 space-y-2">
            {/* Whisper Target Selection */}
            <div className="flex gap-2">
              <Select value={whisperTarget} onValueChange={setWhisperTarget}>
                <SelectTrigger className="w-40 bg-slate-700 border-purple-500/30 text-white">
                  <SelectValue placeholder="Susurrar a..." />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-purple-500/30">
                  <SelectItem value="public">Público</SelectItem>
                  {players.filter(p => p !== (userRole === 'dm' ? 'DM' : 'Jugador')).map(player => (
                    <SelectItem key={player} value={player}>{player}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={fontSize} onValueChange={setFontSize}>
                <SelectTrigger className="w-20 bg-slate-700 border-purple-500/30 text-white">
                  <SelectValue placeholder="Tamaño" />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-purple-500/30">
                  <SelectItem value="sm">S</SelectItem>
                  <SelectItem value="base">M</SelectItem>
                  <SelectItem value="lg">L</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={
                  whisperTarget 
                    ? `Susurrar a ${whisperTarget}...` 
                    : activeChannel === 'ic' 
                      ? 'Habla en personaje...' 
                      : activeChannel === 'ooc'
                        ? 'Comentario fuera de personaje...'
                        : 'Mensaje solo para DM...'
                }
                className="flex-1 bg-slate-700 border-purple-500/30 text-white"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>

            {/* Command Hints */}
            <div className="text-xs text-slate-400 space-y-1">
              <div>💡 <strong>Comandos:</strong></div>
              <div>• <code>/roll 1d20</code> o <code>/r 1d20</code> - Lanzar dados</div>
              <div>• <code>/whisper Jugador mensaje</code> o <code>/w Jugador mensaje</code> - Susurrar</div>
              <div>• <code>Shift + Enter</code> - Nueva línea</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Online Users */}
      <Card className="mt-4 bg-slate-800/50 border-purple-500/20">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-white text-sm">
            <Users className="h-4 w-4 text-purple-400" />
            Jugadores Conectados
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-2">
            {players.map(player => (
              <Badge
                key={player}
                variant={player === 'DM' ? 'default' : 'secondary'}
                className={`${
                  player === 'DM' 
                    ? 'bg-purple-600 text-white' 
                    : 'bg-slate-600 text-slate-200'
                }`}
              >
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                {player}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};