import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapCanvas } from '@/components/MapCanvas';
import { MapGenerator } from '@/components/MapGenerator';
import { TokenSystem } from '@/components/TokenSystem';
import { DiceRoller } from '@/components/DiceRoller';
import { ChatSystem } from '@/components/ChatSystem';
import { InitiativeTracker } from '@/components/InitiativeTracker';
import { Sword, Shield, Users, Dice6, MessageSquare, Map, Settings } from 'lucide-react';
import { GameState, Map as MapType, Token, Initiative, ChatMessage } from '@/lib/gameState';

type UserRole = 'dm' | 'player' | null;

export default function Index() {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [gameState, setGameState] = useState<GameState>({
    currentMap: null,
    tokens: [],
    initiatives: [],
    chatMessages: [],
    fogOfWar: [],
    settings: {
      gridSize: 40,
      showGrid: true,
      showFogOfWar: true,
      soundEnabled: true,
      autoSave: true,
      theme: 'dark'
    }
  });
  const [activeTab, setActiveTab] = useState('map');

  // Load game state from localStorage
  useEffect(() => {
    const savedState = localStorage.getItem('dnd-game-state');
    if (savedState) {
      setGameState(JSON.parse(savedState));
    }
  }, []);

  // Save game state to localStorage
  useEffect(() => {
    localStorage.setItem('dnd-game-state', JSON.stringify(gameState));
  }, [gameState]);

  const updateGameState = (updates: Partial<GameState>) => {
    setGameState(prev => ({ ...prev, ...updates }));
  };

  if (!userRole) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-6">
        <Card className="w-full max-w-md bg-slate-800/50 border-purple-500/20 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-white flex items-center justify-center gap-2">
              <Sword className="h-6 w-6 text-purple-400" />
              Generador de Mapas D&D
              <Shield className="h-6 w-6 text-purple-400" />
            </CardTitle>
            <CardDescription className="text-slate-300">
              Selecciona tu rol para comenzar la aventura
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={() => setUserRole('dm')} 
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              size="lg"
            >
              <Settings className="mr-2 h-4 w-4" />
              Dungeon Master
            </Button>
            <Button 
              onClick={() => setUserRole('player')} 
              variant="outline" 
              className="w-full border-purple-500 text-purple-300 hover:bg-purple-500/10"
              size="lg"
            >
              <Users className="mr-2 h-4 w-4" />
              Jugador
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <header className="bg-slate-800/50 border-b border-purple-500/20 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sword className="h-6 w-6 text-purple-400" />
            <h1 className="text-xl font-bold">Generador de Mapas D&D</h1>
            <Badge variant={userRole === 'dm' ? 'default' : 'secondary'}>
              {userRole === 'dm' ? 'Dungeon Master' : 'Jugador'}
            </Badge>
          </div>
          <Button 
            onClick={() => setUserRole(null)} 
            variant="ghost" 
            size="sm"
            className="text-slate-400 hover:text-white"
          >
            Cambiar Rol
          </Button>
        </div>
      </header>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <TabsList className="bg-slate-800/50 border-b border-purple-500/20 rounded-none justify-start p-0">
              <TabsTrigger value="map" className="flex items-center gap-2">
                <Map className="h-4 w-4" />
                Mapa
              </TabsTrigger>
              {userRole === 'dm' && (
                <TabsTrigger value="generator" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Generador
                </TabsTrigger>
              )}
              <TabsTrigger value="tokens" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Tokens
              </TabsTrigger>
              <TabsTrigger value="dice" className="flex items-center gap-2">
                <Dice6 className="h-4 w-4" />
                Dados
              </TabsTrigger>
              <TabsTrigger value="chat" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Chat
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 flex">
              <TabsContent value="map" className="flex-1 m-0">
                <MapCanvas 
                  gameState={gameState}
                  updateGameState={updateGameState}
                  userRole={userRole}
                />
              </TabsContent>

              {userRole === 'dm' && (
                <TabsContent value="generator" className="flex-1 m-0">
                  <MapGenerator 
                    onMapGenerated={(map: MapType) => updateGameState({ currentMap: map })}
                  />
                </TabsContent>
              )}

              <TabsContent value="tokens" className="flex-1 m-0">
                <TokenSystem 
                  tokens={gameState.tokens}
                  onTokensUpdate={(tokens: Token[]) => updateGameState({ tokens })}
                  userRole={userRole}
                />
              </TabsContent>

              <TabsContent value="dice" className="flex-1 m-0">
                <DiceRoller 
                  onRoll={(result: string) => {
                    const newMessage: ChatMessage = {
                      id: Date.now(),
                      type: 'dice',
                      user: userRole === 'dm' ? 'DM' : 'Jugador',
                      content: result,
                      timestamp: new Date().toLocaleTimeString()
                    };
                    updateGameState({ 
                      chatMessages: [...gameState.chatMessages, newMessage] 
                    });
                  }}
                />
              </TabsContent>

              <TabsContent value="chat" className="flex-1 m-0">
                <ChatSystem 
                  messages={gameState.chatMessages}
                  onMessageSend={(message: string) => {
                    const newMessage: ChatMessage = {
                      id: Date.now(),
                      type: 'chat',
                      user: userRole === 'dm' ? 'DM' : 'Jugador',
                      content: message,
                      timestamp: new Date().toLocaleTimeString()
                    };
                    updateGameState({ 
                      chatMessages: [...gameState.chatMessages, newMessage] 
                    });
                  }}
                  userRole={userRole}
                />
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Right Sidebar */}
        <div className="w-80 bg-slate-800/30 border-l border-purple-500/20 p-4">
          <InitiativeTracker 
            initiatives={gameState.initiatives}
            onInitiativesUpdate={(initiatives: Initiative[]) => updateGameState({ initiatives })}
            userRole={userRole}
          />
        </div>
      </div>
    </div>
  );
}