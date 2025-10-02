import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, Plus, Minus, RotateCcw } from 'lucide-react';

interface DiceResult {
  expression: string;
  rolls: number[];
  modifier: number;
  total: number;
  timestamp: Date;
  critical?: boolean;
}

interface DiceRollerProps {
  onRoll: (result: string) => void;
}

export const DiceRoller: React.FC<DiceRollerProps> = ({ onRoll }) => {
  const [expression, setExpression] = useState('1d20');
  const [modifier, setModifier] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const [lastResult, setLastResult] = useState<DiceResult | null>(null);
  const [rollHistory, setRollHistory] = useState<DiceResult[]>([]);
  const [animatingDice, setAnimatingDice] = useState<number[]>([]);

  // Load roll history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('dnd-roll-history');
    if (savedHistory) {
      const history = JSON.parse(savedHistory);
      setRollHistory(history.map((r: DiceResult) => ({
        ...r,
        timestamp: new Date(r.timestamp)
      })));
    }
  }, []);

  // Save roll history to localStorage
  useEffect(() => {
    localStorage.setItem('dnd-roll-history', JSON.stringify(rollHistory));
  }, [rollHistory]);

  const parseDiceExpression = (expr: string): { count: number; sides: number } | null => {
    const match = expr.match(/^(\d+)d(\d+)$/i);
    if (!match) return null;
    
    const count = parseInt(match[1]);
    const sides = parseInt(match[2]);
    
    if (count < 1 || count > 100 || ![4, 6, 8, 10, 12, 20, 100].includes(sides)) {
      return null;
    }
    
    return { count, sides };
  };

  const rollDice = (sides: number): number => {
    return Math.floor(Math.random() * sides) + 1;
  };

  const animateDiceRoll = async (count: number): Promise<void> => {
    const animationFrames = 10;
    const frameDelay = 100;
    
    for (let frame = 0; frame < animationFrames; frame++) {
      const randomValues = Array(count).fill(0).map(() => Math.floor(Math.random() * 6) + 1);
      setAnimatingDice(randomValues);
      await new Promise(resolve => setTimeout(resolve, frameDelay));
    }
    
    setAnimatingDice([]);
  };

  const handleRoll = async () => {
    const parsed = parseDiceExpression(expression);
    if (!parsed) {
      alert('Expresión de dados inválida. Usa formato como "1d20", "2d6", etc.');
      return;
    }

    setIsRolling(true);
    
    // Animate dice
    await animateDiceRoll(parsed.count);
    
    // Roll actual dice
    const rolls = Array(parsed.count).fill(0).map(() => rollDice(parsed.sides));
    const rollSum = rolls.reduce((sum, roll) => sum + roll, 0);
    const total = rollSum + modifier;
    
    // Check for critical (natural 20 on d20, or max roll on any die)
    const critical = (parsed.sides === 20 && rolls.includes(20)) || 
                    rolls.every(roll => roll === parsed.sides);

    const result: DiceResult = {
      expression: `${parsed.count}d${parsed.sides}`,
      rolls,
      modifier,
      total,
      timestamp: new Date(),
      critical
    };

    setLastResult(result);
    setRollHistory(prev => [result, ...prev.slice(0, 49)]); // Keep last 50 rolls
    
    // Format result for chat
    const resultText = `🎲 ${result.expression}${modifier !== 0 ? (modifier > 0 ? `+${modifier}` : `${modifier}`) : ''}: [${rolls.join(', ')}]${modifier !== 0 ? ` ${modifier > 0 ? '+' : ''}${modifier}` : ''} = **${total}**${critical ? ' ✨ CRÍTICO!' : ''}`;
    onRoll(resultText);
    
    setIsRolling(false);
  };

  const quickRoll = async (diceExpression: string, mod: number = 0) => {
    setExpression(diceExpression);
    setModifier(mod);
    
    // Small delay to update UI
    setTimeout(() => handleRoll(), 100);
  };

  const getDiceIcon = (value: number) => {
    const icons = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];
    const IconComponent = icons[Math.min(value - 1, 5)];
    return <IconComponent className="h-6 w-6" />;
  };

  const clearHistory = () => {
    if (confirm('¿Estás seguro de que quieres borrar todo el historial?')) {
      setRollHistory([]);
      localStorage.removeItem('dnd-roll-history');
    }
  };

  return (
    <div className="h-full bg-slate-800/20 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="bg-slate-800/50 border-purple-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Dice6 className="h-5 w-5 text-purple-400" />
              Sistema de Dados Virtual
            </CardTitle>
            <CardDescription className="text-slate-300">
              Lanza dados con animaciones y mantén un historial de todas las tiradas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="custom" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-slate-700/50">
                <TabsTrigger value="custom" className="text-white">Dados Personalizados</TabsTrigger>
                <TabsTrigger value="quick" className="text-white">Tiradas Rápidas</TabsTrigger>
              </TabsList>
              
              <TabsContent value="custom" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expression" className="text-white">Expresión de Dados</Label>
                    <Input
                      id="expression"
                      value={expression}
                      onChange={(e) => setExpression(e.target.value)}
                      placeholder="ej: 1d20, 2d6, 3d8"
                      className="bg-slate-700 border-purple-500/30 text-white"
                    />
                    <p className="text-xs text-slate-400">
                      Formato: [cantidad]d[caras] (ej: 1d20, 2d6)
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="modifier" className="text-white">Modificador</Label>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setModifier(prev => prev - 1)}
                        className="border-purple-500/30 text-purple-300"
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <Input
                        id="modifier"
                        type="number"
                        value={modifier}
                        onChange={(e) => setModifier(parseInt(e.target.value) || 0)}
                        className="bg-slate-700 border-purple-500/30 text-white text-center"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setModifier(prev => prev + 1)}
                        className="border-purple-500/30 text-purple-300"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-white">Acción</Label>
                    <Button
                      onClick={handleRoll}
                      disabled={isRolling}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                      size="lg"
                    >
                      {isRolling ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Lanzando...
                        </>
                      ) : (
                        <>
                          <Dice6 className="mr-2 h-4 w-4" />
                          Lanzar Dados
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Dice Animation */}
                {animatingDice.length > 0 && (
                  <div className="flex justify-center items-center p-4">
                    <div className="flex gap-2">
                      {animatingDice.map((value, index) => (
                        <div
                          key={index}
                          className="animate-bounce bg-purple-600 p-3 rounded-lg text-white"
                        >
                          {getDiceIcon(value)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Last Result */}
                {lastResult && !isRolling && (
                  <Card className={`${lastResult.critical ? 'bg-yellow-900/20 border-yellow-500/50' : 'bg-slate-700/50 border-purple-500/20'}`}>
                    <CardContent className="p-4">
                      <div className="text-center">
                        <div className="text-sm text-slate-400 mb-2">Último resultado:</div>
                        <div className="text-2xl font-bold text-white mb-2">
                          {lastResult.expression}
                          {lastResult.modifier !== 0 && (
                            <span className="text-lg">
                              {lastResult.modifier > 0 ? '+' : ''}{lastResult.modifier}
                            </span>
                          )}
                        </div>
                        <div className="text-lg text-slate-300 mb-2">
                          [{lastResult.rolls.join(', ')}]
                          {lastResult.modifier !== 0 && (
                            <span> {lastResult.modifier > 0 ? '+' : ''}{lastResult.modifier}</span>
                          )}
                        </div>
                        <div className={`text-3xl font-bold ${lastResult.critical ? 'text-yellow-400' : 'text-purple-400'}`}>
                          = {lastResult.total}
                          {lastResult.critical && <span className="ml-2">✨</span>}
                        </div>
                        {lastResult.critical && (
                          <Badge variant="secondary" className="mt-2 bg-yellow-600 text-yellow-100">
                            ¡CRÍTICO!
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
              
              <TabsContent value="quick" className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {/* Common D&D rolls */}
                  <Button
                    onClick={() => quickRoll('1d20', 0)}
                    variant="outline"
                    className="h-16 flex flex-col border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                  >
                    <Dice6 className="h-6 w-6 mb-1" />
                    <span>d20</span>
                  </Button>
                  
                  <Button
                    onClick={() => quickRoll('1d12', 0)}
                    variant="outline"
                    className="h-16 flex flex-col border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                  >
                    <Dice6 className="h-6 w-6 mb-1" />
                    <span>d12</span>
                  </Button>
                  
                  <Button
                    onClick={() => quickRoll('1d10', 0)}
                    variant="outline"
                    className="h-16 flex flex-col border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                  >
                    <Dice6 className="h-6 w-6 mb-1" />
                    <span>d10</span>
                  </Button>
                  
                  <Button
                    onClick={() => quickRoll('1d8', 0)}
                    variant="outline"
                    className="h-16 flex flex-col border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                  >
                    <Dice6 className="h-6 w-6 mb-1" />
                    <span>d8</span>
                  </Button>
                  
                  <Button
                    onClick={() => quickRoll('1d6', 0)}
                    variant="outline"
                    className="h-16 flex flex-col border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                  >
                    <Dice6 className="h-6 w-6 mb-1" />
                    <span>d6</span>
                  </Button>
                  
                  <Button
                    onClick={() => quickRoll('1d4', 0)}
                    variant="outline"
                    className="h-16 flex flex-col border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                  >
                    <Dice6 className="h-6 w-6 mb-1" />
                    <span>d4</span>
                  </Button>
                  
                  <Button
                    onClick={() => quickRoll('2d6', 0)}
                    variant="outline"
                    className="h-16 flex flex-col border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                  >
                    <Dice6 className="h-6 w-6 mb-1" />
                    <span>2d6</span>
                  </Button>
                  
                  <Button
                    onClick={() => quickRoll('1d100', 0)}
                    variant="outline"
                    className="h-16 flex flex-col border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                  >
                    <Dice6 className="h-6 w-6 mb-1" />
                    <span>d100</span>
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Button
                    onClick={() => quickRoll('1d20', 5)}
                    variant="outline"
                    className="border-green-500/30 text-green-300 hover:bg-green-500/10"
                  >
                    Ataque (+5)
                  </Button>
                  
                  <Button
                    onClick={() => quickRoll('1d20', 3)}
                    variant="outline"
                    className="border-blue-500/30 text-blue-300 hover:bg-blue-500/10"
                  >
                    Salvación (+3)
                  </Button>
                  
                  <Button
                    onClick={() => quickRoll('1d8', 2)}
                    variant="outline"
                    className="border-red-500/30 text-red-300 hover:bg-red-500/10"
                  >
                    Daño (1d8+2)
                  </Button>
                  
                  <Button
                    onClick={() => quickRoll('1d20', 0)}
                    variant="outline"
                    className="border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                  >
                    Iniciativa
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Roll History */}
        {rollHistory.length > 0 && (
          <Card className="bg-slate-800/50 border-purple-500/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">Historial de Tiradas</CardTitle>
                <Button
                  onClick={clearHistory}
                  size="sm"
                  variant="ghost"
                  className="text-slate-400 hover:text-white"
                >
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Limpiar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {rollHistory.slice(0, 20).map((result, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-2 rounded ${
                      result.critical ? 'bg-yellow-900/20' : 'bg-slate-700/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-slate-400">
                        {result.timestamp.toLocaleTimeString()}
                      </span>
                      <span className="text-white font-mono">
                        {result.expression}
                        {result.modifier !== 0 && (
                          <span>{result.modifier > 0 ? '+' : ''}{result.modifier}</span>
                        )}
                      </span>
                      <span className="text-slate-300">
                        [{result.rolls.join(', ')}]
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${result.critical ? 'text-yellow-400' : 'text-purple-400'}`}>
                        {result.total}
                      </span>
                      {result.critical && <span className="text-yellow-400">✨</span>}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};