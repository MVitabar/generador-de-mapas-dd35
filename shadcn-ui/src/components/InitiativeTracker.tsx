import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sword, Plus, Edit, Trash2, Play, Pause, SkipForward, RotateCcw, Clock } from 'lucide-react';

interface Initiative {
  id: string;
  name: string;
  initiative: number;
  hp: number;
  maxHp: number;
  ac: number;
  type: 'player' | 'npc' | 'enemy';
  conditions: string[];
  notes: string;
}

interface InitiativeTrackerProps {
  initiatives: Initiative[];
  onInitiativesUpdate: (initiatives: Initiative[]) => void;
  userRole: 'dm' | 'player';
}

export const InitiativeTracker: React.FC<InitiativeTrackerProps> = ({ 
  initiatives, 
  onInitiativesUpdate, 
  userRole 
}) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingInitiative, setEditingInitiative] = useState<Initiative | null>(null);
  const [currentTurn, setCurrentTurn] = useState(0);
  const [round, setRound] = useState(1);
  const [combatActive, setCombatActive] = useState(false);
  const [newInitiative, setNewInitiative] = useState<Partial<Initiative>>({
    name: '',
    initiative: 0,
    hp: 20,
    maxHp: 20,
    ac: 10,
    type: 'player',
    conditions: [],
    notes: ''
  });

  const conditions = [
    'Cegado', 'Encantado', 'Ensordecido', 'Asustado', 'Agarrado',
    'Incapacitado', 'Invisible', 'Paralizado', 'Petrificado', 'Envenenado',
    'Prono', 'Restringido', 'Aturdido', 'Inconsciente', 'Concentrándose'
  ];

  const sortedInitiatives = [...initiatives].sort((a, b) => b.initiative - a.initiative);

  const handleAddInitiative = () => {
    if (!newInitiative.name) return;

    const initiative: Initiative = {
      id: `init_${Date.now()}`,
      name: newInitiative.name,
      initiative: newInitiative.initiative || 0,
      hp: newInitiative.hp || 20,
      maxHp: newInitiative.maxHp || 20,
      ac: newInitiative.ac || 10,
      type: newInitiative.type as Initiative['type'],
      conditions: [],
      notes: newInitiative.notes || ''
    };

    onInitiativesUpdate([...initiatives, initiative]);
    setNewInitiative({
      name: '',
      initiative: 0,
      hp: 20,
      maxHp: 20,
      ac: 10,
      type: 'player',
      conditions: [],
      notes: ''
    });
    setIsAddDialogOpen(false);
  };

  const handleEditInitiative = (initiative: Initiative) => {
    setEditingInitiative(initiative);
    setNewInitiative({ ...initiative });
    setIsAddDialogOpen(true);
  };

  const handleUpdateInitiative = () => {
    if (!editingInitiative || !newInitiative.name) return;

    const updatedInitiatives = initiatives.map(init =>
      init.id === editingInitiative.id
        ? { ...init, ...newInitiative }
        : init
    );

    onInitiativesUpdate(updatedInitiatives);
    setEditingInitiative(null);
    setIsAddDialogOpen(false);
  };

  const handleDeleteInitiative = (id: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta entrada?')) {
      onInitiativesUpdate(initiatives.filter(init => init.id !== id));
      if (currentTurn >= sortedInitiatives.length - 1) {
        setCurrentTurn(Math.max(0, sortedInitiatives.length - 2));
      }
    }
  };

  const handleHpChange = (id: string, newHp: number) => {
    const updatedInitiatives = initiatives.map(init =>
      init.id === id
        ? { ...init, hp: Math.max(0, Math.min(newHp, init.maxHp)) }
        : init
    );
    onInitiativesUpdate(updatedInitiatives);
  };

  const toggleCondition = (id: string, condition: string) => {
    const updatedInitiatives = initiatives.map(init => {
      if (init.id === id) {
        const conditions = init.conditions.includes(condition)
          ? init.conditions.filter(c => c !== condition)
          : [...init.conditions, condition];
        return { ...init, conditions };
      }
      return init;
    });
    onInitiativesUpdate(updatedInitiatives);
  };

  const startCombat = () => {
    if (sortedInitiatives.length === 0) {
      alert('Añade al menos un participante antes de comenzar el combate');
      return;
    }
    setCombatActive(true);
    setCurrentTurn(0);
    setRound(1);
  };

  const endCombat = () => {
    setCombatActive(false);
    setCurrentTurn(0);
    setRound(1);
  };

  const nextTurn = () => {
    if (currentTurn >= sortedInitiatives.length - 1) {
      setCurrentTurn(0);
      setRound(prev => prev + 1);
    } else {
      setCurrentTurn(prev => prev + 1);
    }
  };

  const rollInitiative = () => {
    const updatedInitiatives = initiatives.map(init => ({
      ...init,
      initiative: Math.floor(Math.random() * 20) + 1
    }));
    onInitiativesUpdate(updatedInitiatives);
  };

  const getTypeColor = (type: Initiative['type']) => {
    switch (type) {
      case 'player': return 'bg-blue-600';
      case 'npc': return 'bg-green-600';
      case 'enemy': return 'bg-red-600';
      default: return 'bg-gray-600';
    }
  };

  const getHpColor = (hp: number, maxHp: number) => {
    const percentage = (hp / maxHp) * 100;
    if (percentage > 75) return 'text-green-400';
    if (percentage > 50) return 'text-yellow-400';
    if (percentage > 25) return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-4">
      <Card className="bg-slate-800/50 border-purple-500/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-white">
              <Sword className="h-5 w-5 text-purple-400" />
              Rastreador de Iniciativa
            </CardTitle>
            {userRole === 'dm' && (
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
                    <Plus className="h-4 w-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-slate-800 border-purple-500/30 text-white">
                  <DialogHeader>
                    <DialogTitle>
                      {editingInitiative ? 'Editar Participante' : 'Añadir Participante'}
                    </DialogTitle>
                  </DialogHeader>
                  
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">Nombre</Label>
                      <Input
                        id="name"
                        value={newInitiative.name || ''}
                        onChange={(e) => setNewInitiative({ ...newInitiative, name: e.target.value })}
                        className="col-span-3 bg-slate-700 border-purple-500/30"
                      />
                    </div>
                    
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="type" className="text-right">Tipo</Label>
                      <Select
                        value={newInitiative.type}
                        onValueChange={(value) => setNewInitiative({ ...newInitiative, type: value as Initiative['type'] })}
                      >
                        <SelectTrigger className="col-span-3 bg-slate-700 border-purple-500/30">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-700 border-purple-500/30">
                          <SelectItem value="player">Jugador</SelectItem>
                          <SelectItem value="npc">PNJ</SelectItem>
                          <SelectItem value="enemy">Enemigo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="initiative">Iniciativa</Label>
                        <Input
                          id="initiative"
                          type="number"
                          value={newInitiative.initiative || ''}
                          onChange={(e) => setNewInitiative({ ...newInitiative, initiative: parseInt(e.target.value) || 0 })}
                          className="bg-slate-700 border-purple-500/30"
                        />
                      </div>
                      <div>
                        <Label htmlFor="ac">CA</Label>
                        <Input
                          id="ac"
                          type="number"
                          value={newInitiative.ac || ''}
                          onChange={(e) => setNewInitiative({ ...newInitiative, ac: parseInt(e.target.value) || 0 })}
                          className="bg-slate-700 border-purple-500/30"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="hp">HP Actual</Label>
                        <Input
                          id="hp"
                          type="number"
                          value={newInitiative.hp || ''}
                          onChange={(e) => setNewInitiative({ ...newInitiative, hp: parseInt(e.target.value) || 0 })}
                          className="bg-slate-700 border-purple-500/30"
                        />
                      </div>
                      <div>
                        <Label htmlFor="maxHp">HP Máximo</Label>
                        <Input
                          id="maxHp"
                          type="number"
                          value={newInitiative.maxHp || ''}
                          onChange={(e) => setNewInitiative({ ...newInitiative, maxHp: parseInt(e.target.value) || 0 })}
                          className="bg-slate-700 border-purple-500/30"
                        />
                      </div>
                    </div>
                  </div>

                  <DialogFooter>
                    <Button
                      onClick={editingInitiative ? handleUpdateInitiative : handleAddInitiative}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      {editingInitiative ? 'Actualizar' : 'Añadir'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
          
          {combatActive && (
            <div className="flex items-center gap-4 text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>Ronda {round}</span>
              </div>
              {sortedInitiatives[currentTurn] && (
                <div className="flex items-center gap-2">
                  <span>Turno:</span>
                  <Badge className={getTypeColor(sortedInitiatives[currentTurn].type)}>
                    {sortedInitiatives[currentTurn].name}
                  </Badge>
                </div>
              )}
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Combat Controls */}
          {userRole === 'dm' && (
            <div className="flex gap-2 flex-wrap">
              {!combatActive ? (
                <>
                  <Button onClick={startCombat} className="bg-green-600 hover:bg-green-700">
                    <Play className="mr-2 h-4 w-4" />
                    Iniciar Combate
                  </Button>
                  <Button onClick={rollInitiative} variant="outline" className="border-purple-500/30">
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Tirar Iniciativa
                  </Button>
                </>
              ) : (
                <>
                  <Button onClick={nextTurn} className="bg-blue-600 hover:bg-blue-700">
                    <SkipForward className="mr-2 h-4 w-4" />
                    Siguiente Turno
                  </Button>
                  <Button onClick={endCombat} variant="outline" className="border-red-500/30 text-red-300">
                    <Pause className="mr-2 h-4 w-4" />
                    Terminar Combate
                  </Button>
                </>
              )}
            </div>
          )}

          {/* Initiative List */}
          <div className="space-y-2">
            {sortedInitiatives.length === 0 ? (
              <div className="text-center text-slate-400 py-8">
                <Sword className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No hay participantes en la iniciativa</p>
              </div>
            ) : (
              sortedInitiatives.map((init, index) => (
                <Card
                  key={init.id}
                  className={`${
                    combatActive && index === currentTurn
                      ? 'bg-purple-900/50 border-purple-400'
                      : 'bg-slate-700/30 border-slate-600/30'
                  } transition-all`}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-center">
                          <div className="text-lg font-bold text-purple-400">
                            {init.initiative}
                          </div>
                          <div className="text-xs text-slate-400">Init</div>
                        </div>
                        
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white">{init.name}</span>
                            <Badge className={`${getTypeColor(init.type)} text-xs`}>
                              {init.type === 'player' ? 'J' : init.type === 'npc' ? 'PNJ' : 'E'}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-slate-300">
                            <span className={getHpColor(init.hp, init.maxHp)}>
                              HP: {init.hp}/{init.maxHp}
                            </span>
                            <span>CA: {init.ac}</span>
                          </div>
                          
                          {init.conditions.length > 0 && (
                            <div className="flex gap-1 mt-1">
                              {init.conditions.map(condition => (
                                <Badge
                                  key={condition}
                                  variant="secondary"
                                  className="text-xs bg-yellow-600"
                                >
                                  {condition}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* HP Controls */}
                        {(userRole === 'dm' || init.type === 'player') && (
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleHpChange(init.id, init.hp - 1)}
                              className="h-6 w-6 p-0 text-red-400 hover:text-red-300"
                            >
                              -
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleHpChange(init.id, init.hp + 1)}
                              className="h-6 w-6 p-0 text-green-400 hover:text-green-300"
                            >
                              +
                            </Button>
                          </div>
                        )}

                        {/* Action Buttons */}
                        {userRole === 'dm' && (
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEditInitiative(init)}
                              className="h-8 w-8 p-0 text-slate-400 hover:text-white"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteInitiative(init.id)}
                              className="h-8 w-8 p-0 text-red-400 hover:text-red-300"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Quick Add Conditions */}
          {userRole === 'dm' && sortedInitiatives.length > 0 && (
            <Card className="bg-slate-700/30 border-slate-600/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-white">Condiciones Rápidas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1">
                  {conditions.slice(0, 8).map(condition => (
                    <Button
                      key={condition}
                      size="sm"
                      variant="outline"
                      className="text-xs border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                      onClick={() => {
                        if (combatActive && sortedInitiatives[currentTurn]) {
                          toggleCondition(sortedInitiatives[currentTurn].id, condition);
                        }
                      }}
                    >
                      {condition}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
};