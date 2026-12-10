import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { colors } from '../../src/theme/colors';
import { useSkillTreeStore } from '../../src/store/useSkillTreeStore';
import { useUserStore } from '../../src/store/useUserStore';
import { SkillNode } from '../../src/types/skillTree';

const CANVAS_HEIGHT = 760;

export default function SkillTreeScreen() {
  const { width } = useWindowDimensions();
  const canvasWidth = Math.max(360, width - 24);

  const nodes = useSkillTreeStore((s) => s.nodes);
  const addRepsToSkillNode = useSkillTreeStore((s) => s.addRepsToSkillNode);
  const syncMorphWithTree = useUserStore((s) => s.syncMorphWithTree);

  const [selectedNodeId, setSelectedNodeId] = useState<string>('pushup_base');
  const [lastUnlockMessage, setLastUnlockMessage] = useState<string | null>(null);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? nodes[0],
    [nodes, selectedNodeId]
  );

  // Convert bottom-to-top yRatio (0 = bottom, 1 = top) to screen Y (0 = top, CANVAS_HEIGHT = bottom)
  const getCoords = (node: SkillNode) => {
    const x = Math.round(node.xRatio * canvasWidth);
    const y = Math.round((1 - node.yRatio) * (CANVAS_HEIGHT - 110) + 55);
    return { x, y };
  };

  // Build parent -> child edge pairs
  const edges = useMemo(() => {
    const list: {
      key: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      active: boolean;
    }[] = [];

    const byId = new Map(nodes.map((n) => [n.id, n]));
    for (const child of nodes) {
      for (const parentId of child.parentIds) {
        const parent = byId.get(parentId);
        if (!parent) continue;
        const p1 = getCoords(parent);
        const p2 = getCoords(child);
        list.push({
          key: `${parent.id}->${child.id}`,
          x1: p1.x,
          y1: p1.y,
          x2: p2.x,
          y2: p2.y,
          active: parent.status === 'completed' && child.status !== 'locked',
        });
      }
    }
    return list;
  }, [nodes, canvasWidth]);

  const handleQuickLogReps = (node: SkillNode, repsToAdd: number) => {
    const result = addRepsToSkillNode(node.id, repsToAdd);
    syncMorphWithTree(useSkillTreeStore.getState().nodes);

    if (result.unlockedChildIds.length > 0) {
      setLastUnlockMessage(
        `Unlocked next node(s): ${result.unlockedChildIds.join(', ')}`
      );
    } else if (result.completedNow) {
      setLastUnlockMessage(`Completed "${node.label}"!`);
    } else {
      setLastUnlockMessage(null);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topHeader}>
        <Text style={styles.title}>UPWARD SKILL TREE</Text>
        <Text style={styles.subtitle}>
          Rooted at YOU at the bottom • Branches grow upward as reps complete
        </Text>
        {lastUnlockMessage && (
          <View style={styles.banner}>
            <Text style={styles.bannerText}>{lastUnlockMessage}</Text>
          </View>
        )}
      </View>

      <ScrollView
        style={styles.treeScroll}
        contentContainerStyle={{ height: CANVAS_HEIGHT, width: canvasWidth }}
        showsVerticalScrollIndicator={false}
      >
        <Svg width={canvasWidth} height={CANVAS_HEIGHT} style={StyleSheet.absoluteFill}>
          {edges.map((edge) => (
            <Line
              key={edge.key}
              x1={edge.x1}
              y1={edge.y1}
              x2={edge.x2}
              y2={edge.y2}
              stroke={edge.active ? colors.accentGreen : colors.borderSubtle}
              strokeWidth={edge.active ? 2.5 : 1.5}
              strokeDasharray={edge.active ? undefined : '4,4'}
            />
          ))}
        </Svg>

        {nodes.map((node) => {
          const { x, y } = getCoords(node);
          const isRoot = node.id === 'you_root';
          const isSelected = node.id === selectedNode?.id;
          const isCompleted = node.status === 'completed';
          const isLocked = node.status === 'locked';

          const barPercent = Math.min(
            100,
            Math.round(
              (node.currentReps / Math.max(1, node.targetRepsForBar)) * 100
            )
          );

          return (
            <TouchableOpacity
              key={node.id}
              activeOpacity={0.85}
              onPress={() => setSelectedNodeId(node.id)}
              style={[
                styles.nodeCard,
                {
                  left: Math.max(4, Math.min(canvasWidth - 96, x - 46)),
                  top: Math.max(6, Math.min(CANVAS_HEIGHT - 74, y - 34)),
                },
                isRoot && styles.rootNode,
                isCompleted && styles.completedNode,
                isLocked && styles.lockedNode,
                isSelected && styles.selectedNode,
              ]}
            >
              <View style={styles.nodeHeaderRow}>
                <Text
                  style={[
                    styles.nodeLabel,
                    isLocked && styles.lockedText,
                  ]}
                  numberOfLines={1}
                >
                  {node.label}
                </Text>
                {isCompleted && !isRoot && (
                  <Text style={styles.greenTick}>✓</Text>
                )}
                {isLocked && <Text style={styles.lockIcon}>🔒</Text>}
              </View>

              {!isRoot && (
                <>
                  <View style={styles.loadingTrack}>
                    <View
                      style={[
                        styles.loadingFill,
                        {
                          width: `${barPercent}%`,
                          backgroundColor: isCompleted
                            ? colors.accentGreen
                            : colors.accentPink,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.repMeta}>
                    {node.currentReps}/{node.optimalRepsToUnlock} reps
                  </Text>
                </>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Selected Node Inspector */}
      {selectedNode && selectedNode.id !== 'you_root' && (
        <View style={styles.inspector}>
          <View style={styles.inspectorTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.inspectorTitle}>{selectedNode.label}</Text>
              <Text style={styles.inspectorDesc}>{selectedNode.summary}</Text>
            </View>
            <View style={styles.statusPill}>
              <Text style={styles.statusPillText}>
                {selectedNode.status.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.inspectorActions}>
            <TouchableOpacity
              disabled={selectedNode.status === 'locked'}
              style={[
                styles.logBtn,
                selectedNode.status === 'locked' && styles.disabledBtn,
              ]}
              onPress={() => handleQuickLogReps(selectedNode, 15)}
            >
              <Text style={styles.logBtnText}>+15 REPS</Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={selectedNode.status === 'locked'}
              style={[
                styles.optimalBtn,
                selectedNode.status === 'locked' && styles.disabledBtn,
              ]}
              onPress={() =>
                handleQuickLogReps(
                  selectedNode,
                  Math.max(1, selectedNode.optimalRepsToUnlock - selectedNode.currentReps)
                )
              }
            >
              <Text style={styles.optimalBtnText}>COMPLETE OPTIMAL</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
  },
  topHeader: {
    marginBottom: 8,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  banner: {
    backgroundColor: '#1B2E18',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.accentGreen,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 6,
  },
  bannerText: {
    color: colors.accentGreen,
    fontSize: 11,
    fontWeight: '700',
  },
  treeScroll: {
    flex: 1,
    backgroundColor: colors.bgElevated,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  nodeCard: {
    position: 'absolute',
    width: 92,
    backgroundColor: colors.bgCard,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.accentPink,
    padding: 6,
  },
  rootNode: {
    backgroundColor: colors.accentPurple,
    borderColor: colors.accentGold,
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
  },
  completedNode: {
    borderColor: colors.accentGreen,
  },
  lockedNode: {
    backgroundColor: '#16161B',
    borderColor: colors.borderSubtle,
    opacity: 0.75,
  },
  selectedNode: {
    shadowColor: colors.accentPink,
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 4,
  },
  nodeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
  },
  nodeLabel: {
    color: colors.textPrimary,
    fontSize: 10,
    fontWeight: '700',
    flex: 1,
  },
  lockedText: {
    color: colors.textMuted,
  },
  greenTick: {
    color: colors.accentGreen,
    fontSize: 12,
    fontWeight: '900',
  },
  lockIcon: {
    fontSize: 10,
  },
  loadingTrack: {
    height: 5,
    backgroundColor: colors.bgPrimary,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 5,
  },
  loadingFill: {
    height: '100%',
    borderRadius: 999,
  },
  repMeta: {
    color: colors.textSecondary,
    fontSize: 9,
    marginTop: 3,
    fontWeight: '600',
  },
  inspector: {
    backgroundColor: colors.bgElevated,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 12,
    marginTop: 10,
  },
  inspectorTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  inspectorTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  inspectorDesc: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  statusPill: {
    backgroundColor: colors.bgCard,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusPillText: {
    color: colors.accentPink,
    fontSize: 10,
    fontWeight: '800',
  },
  inspectorActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  logBtn: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.accentPink,
    paddingVertical: 10,
    alignItems: 'center',
  },
  logBtnText: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 12,
  },
  optimalBtn: {
    flex: 1,
    backgroundColor: colors.accentGreen,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  optimalBtnText: {
    color: '#111113',
    fontWeight: '800',
    fontSize: 12,
  },
  disabledBtn: {
    opacity: 0.4,
  },
});