import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, Users, Sword, Shield, Heart } from 'lucide-react';

interface Token {
  id: string;
  name: string;
  type: 'player' | 'npc' | 'enemy' | 'object';
  x: number;
  y: number;
  size: number;
  color: string;
  hp?: number;
  maxHp?: number;
  ac?: number;
  speed?: number;
  initiative?: number;
}

interface TokenSystemProps {
  tokens: Token[];
  onTokensUpdate: (tokens: Token[]) => void;
  userRole: 'dm' | 'player';
}

export const TokenSystem: React.FC<TokenSystemProps> = ({ tokens, onTokensUpdate, userRole }) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingToken, setEditingToken] = useState<Token | null>(null);
  const [newToken, setNewToken] = useState<Partial<Token>>({
    name: '',
    type: 'player',
    x: 100,
    y: 100,
    size: 15,
    color: '#8b5cf6',
    hp: 20,
    maxHp: 20,
    ac: 10,
    speed: 30
  });

  const tokenColors = [
    { name: 'Púrpura', value: '#8b5cf6' },
    { name: 'Azul', value: '#3b82f6' },
    { name: 'Verde', value: '#10b981' },
    { name: 'Rojo', value: '#ef4444' },
    { name: 'Amarillo', value: '#f59e0b' },
    { name: 'Rosa', value: '#ec4899' },
    { name: 'Naranja', value: '#f97316' },
    { name: 'Gris', value: '#6b7280' }
  ];

  const tokenTypes = [
    { value: 'player', label: 'Jugador', icon: Users },
    { value: 'npc', label: 'PNJ', icon: Users },
    { value: 'enemy', label: 'Enemigo', icon: Sword },
    { value: 'object', label: 'Objeto', icon: Shield }
  ];

  const handleAddToken = () => {
    if (!newToken.name) return;

    const token: Token = {
      id: `token_${Date.now()}`,
      name: newToken.name,
      type: newToken.type as Token['type'],
      x: newToken.x || 100,
      y: newToken.y || 100,
      size: newToken.size || 15,
      color: newToken.color || '#8b5cf6',
      hp: newToken.hp,
      maxHp: newToken.maxHp,
      ac: newToken.ac,
      speed: newToken.speed,
      initiative: 0
    };

    onTokensUpdate([...tokens, token]);
    setNewToken({
      name: '',
      type: 'player',
      x: 100,
      y: 100,
      size: 15,
      color: '#8b5cf6',
      hp: 20,
      maxHp: 20,
      ac: 10,
      speed: 30
    });
    setIsAddDialogOpen(false);
  };

  const handleEditToken = (token: Token) => {
    setEditingToken(token);
    setNewToken({ ...token });
    setIsAddDialogOpen(true);
  };

  const handleUpdateToken = () => {
    if (!editingToken || !newToken.name) return;

    const updatedTokens = tokens.map(token =>
      token.id === editingToken.id
        ? { ...token, ...newToken }
        : token
    );

    onTokensUpdate(updatedTokens);
    setEditingToken(null);
    setIsAddDialogOpen(false);
  };

  const handleDeleteToken = (tokenId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar este token?')) {
      onTokensUpdate(tokens.filter(token => token.id !== tokenId));
    }
  };

  const handleHpChange = (tokenId: string, newHp: number) => {
    const updatedTokens = tokens.map(token =>
      token.id === tokenId
        ? { ...token, hp: Math.max(0, Math.min(newHp, token.maxHp || 100)) }
        : token
    );
    onTokensUpdate(updatedTokens);
  };

  const getTokenTypeIcon = (type: Token['type']) => {
    const tokenType = tokenTypes.find(t => t.value === type);
    return tokenType ? tokenType.icon : Users;
  };

  const canEditToken = (token: Token) => {
    return userRole === 'dm' || token.type === 'player';
  };

  return (
    <div className="h-full bg-slate-800/20 p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Sistema de Tokens</h2>
            <p className="text-slate-400">Gestiona personajes, NPCs y objetos en el mapa</p>
          </div>
          
          {userRole === 'dm' && (
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-purple-600 hover:bg-purple-700">
                  <Plus className="mr-2 h-4 w-4" />
                  Añadir Token
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-slate-800 border-purple-500/30 text-white">
                <DialogHeader>
                  <DialogTitle>
                    {editingToken ? 'Editar Token' : 'Añadir Nuevo Token'}
                  </DialogTitle>
                  <DialogDescription className="text-slate-400">
                    Configura las propiedades del token
                  </DialogDescription>
                </DialogHeader>
                
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Nombre</Label>
                    <Input
                      id="name"
                      value={newToken.name || ''}
                      onChange={(e) => setNewToken({ ...newToken, name: e.target.value })}
                      className="col-span-3 bg-slate-700 border-purple-500/30"
                    />
                  </div>
                  
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">Tipo</Label>
                    <Select
                      value={newToken.type}
                      onValueChange={(value) => setNewToken({ ...newToken, type: value as Token['type'] })}
                    >
                      <SelectTrigger className="col-span-3 bg-slate-700 border-purple-500/30">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-700 border-purple-500/30">
                        {tokenTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="color" className="text-right">Color</Label>
                    <div className="col-span-3 flex gap-2">
                      {tokenColors.map(color => (
                        <button
                          key={color.value}
                          className={`w-8 h-8 rounded-full border-2 ${
                            newToken.color === color.value ? 'border-white' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: color.value }}
                          onClick={() => setNewToken({ ...newToken, color: color.value })}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="hp">HP</Label>
                      <Input
                        id="hp"
                        type="number"
                        value={newToken.hp || ''}
                        onChange={(e) => setNewToken({ ...newToken, hp: parseInt(e.target.value) || 0 })}
                        className="bg-slate-700 border-purple-500/30"
                      />
                    </div>
                    <div>
                      <Label htmlFor="maxHp">HP Máximo</Label>
                      <Input
                        id="maxHp"
                        type="number"
                        value={newToken.maxHp || ''}
                        onChange={(e) => setNewToken({ ...newToken, maxHp: parseInt(e.target.value) || 0 })}
                        className="bg-slate-700 border-purple-500/30"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="ac">Clase de Armadura</Label>
                      <Input
                        id="ac"
                        type="number"
                        value={newToken.ac || ''}
                        onChange={(e) => setNewToken({ ...newToken, ac: parseInt(e.target.value) || 0 })}
                        className="bg-slate-700 border-purple-500/30"
                      />
                    </div>
                    <div>
                      <Label htmlFor="speed">Velocidad</Label>
                      <Input
                        id="speed"
                        type="number"
                        value={newToken.speed || ''}
                        onChange={(e) => setNewToken({ ...newToken, speed: parseInt(e.target.value) || 0 })}
                        className="bg-slate-700 border-purple-500/30"
                      />
                    </div>
                  </div>
                </div>

                <DialogFooter>
                  <Button
                    onClick={editingToken ? handleUpdateToken : handleAddToken}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    {editingToken ? 'Actualizar' : 'Añadir'} Token
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Token List */}
        <div className="grid gap-4">
          {tokens.length === 0 ? (
            <Card className="bg-slate-800/50 border-purple-500/20">
              <CardContent className="flex items-center justify-center h-32">
                <p className="text-slate-400">No hay tokens en el mapa</p>
              </CardContent>
            </Card>
          ) : (
            tokens.map(token => {
              const IconComponent = getTokenTypeIcon(token.type);
              const hpPercentage = token.hp && token.maxHp ? (token.hp / token.maxHp) * 100 : 100;
              
              return (
                <Card key={token.id} className="bg-slate-800/50 border-purple-500/20">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: token.color }}
                        >
                          <IconComponent className="h-4 w-4 text-white" />
                        </div>
                        
                        <div>
                          <h3 className="font-semibold text-white">{token.name}</h3>
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <Badge variant="secondary" className="text-xs">
                              {tokenTypes.find(t => t.value === token.type)?.label}
                            </Badge>
                            <span>Pos: ({token.x}, {token.y})</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {/* HP Bar */}
                        {token.hp !== undefined && token.maxHp && (
                          <div className="flex items-center gap-2">
                            <Heart className="h-4 w-4 text-red-400" />
                            <div className="w-20 h-2 bg-slate-600 rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all ${
                                  hpPercentage > 50 ? 'bg-green-500' :
                                  hpPercentage > 25 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                                style={{ width: `${hpPercentage}%` }}
                              />
                            </div>
                            <span className="text-sm text-white font-mono">
                              {token.hp}/{token.maxHp}
                            </span>
                            
                            {canEditToken(token) && (
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleHpChange(token.id, token.hp! - 1)}
                                  className="h-6 w-6 p-0 text-red-400 hover:text-red-300"
                                >
                                  -
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleHpChange(token.id, token.hp! + 1)}
                                  className="h-6 w-6 p-0 text-green-400 hover:text-green-300"
                                >
                                  +
                                </Button>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Stats */}
                        <div className="flex items-center gap-3 text-sm text-slate-400">
                          {token.ac && (
                            <div className="flex items-center gap-1">
                              <Shield className="h-3 w-3" />
                              <span>{token.ac}</span>
                            </div>
                          )}
                          {token.speed && (
                            <div className="flex items-center gap-1">
                              <span>🏃</span>
                              <span>{token.speed}ft</span>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        {canEditToken(token) && (
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEditToken(token)}
                              className="h-8 w-8 p-0 text-slate-400 hover:text-white"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            {userRole === 'dm' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteToken(token.id)}
                                className="h-8 w-8 p-0 text-red-400 hover:text-red-300"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Stats Summary */}
        {tokens.length > 0 && (
          <Card className="bg-slate-800/50 border-purple-500/20">
            <CardHeader>
              <CardTitle className="text-white text-lg">Resumen</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-400">
                    {tokens.filter(t => t.type === 'player').length}
                  </div>
                  <div className="text-slate-400">Jugadores</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-400">
                    {tokens.filter(t => t.type === 'npc').length}
                  </div>
                  <div className="text-slate-400">NPCs</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-400">
                    {tokens.filter(t => t.type === 'enemy').length}
                  </div>
                  <div className="text-slate-400">Enemigos</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">
                    {tokens.filter(t => t.type === 'object').length}
                  </div>
                  <div className="text-slate-400">Objetos</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};