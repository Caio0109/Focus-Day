
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

import {
  Feather,
  MaterialCommunityIcons,
} from '@expo/vector-icons';

const C = {
  green: '#22A65E',
  lightGreen: '#E8F5EB',
  iconGreen: '#C8E9D6',
  background: '#F5F8F6',
  white: '#FFFFFF',
  text: '#263B50',
  gray: '#849296',
  border: '#D9EFE2',
  red: '#FF5252',
  disabled: '#93D6B5',
};

const initialHabits = [
  {
    id: '1',
    name: 'Beber Água',
    frequency: 'Manhã',
    icon: 'water-outline',
    unit: 'ml',
    goal: 2100,
    values: {
      Ontem: 1000,
      Hoje: 1000,
      Amanhã: 0,
    },
  },
  {
    id: '2',
    name: 'Meditação',
    frequency: 'Manhã',
    icon: 'brain',
    unit: 'min',
    goal: 10,
    values: {
      Ontem: 0,
      Hoje: 0,
      Amanhã: 0,
    },
  },
];

export default function HomeScreen({
  userName = 'Usuário',
  onLogout,
}) {
  const [habits, setHabits] = useState(initialHabits);
  const [day, setDay] = useState('Hoje');
  const [page, setPage] = useState('home');

  const [modal, setModal] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [habitName, setHabitName] = useState('');
  const [frequency, setFrequency] = useState('');
  const [unit, setUnit] = useState('check');
  const [goal, setGoal] = useState('1');

  const [progressId, setProgressId] = useState(null);
  const [draftValue, setDraftValue] = useState(0);
  const [customValue, setCustomValue] = useState('');

  const activeHabit = habits.find(
    habit => habit.id === progressId
  );

  const date = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  function getValue(habit, selectedDay = day) {
    return habit.values[selectedDay] || 0;
  }

  function isDone(habit, selectedDay = day) {
    return getValue(habit, selectedDay) >= habit.goal;
  }

  function getCompleted(selectedDay) {
    return habits.filter(
      habit => isDone(habit, selectedDay)
    ).length;
  }

  const completedCount = getCompleted(day);

  const totalProgress = habits.length
    ? completedCount / habits.length * 100
    : 0;

  const validGoal =
    Number.isFinite(Number(goal)) &&
    Number(goal) > 0;

  const validHabit =
    habitName.trim().length > 0 &&
    frequency !== '' &&
    (unit === 'check' || validGoal);

  function updateValue(id, value) {
    if (day === 'Amanhã') return;

    setHabits(current =>
      current.map(habit =>
        habit.id === id
          ? {
              ...habit,
              values: {
                ...habit.values,
                [day]: Math.max(0, value),
              },
            }
          : habit
      )
    );
  }

  function toggleHabit(habit) {
    if (day === 'Amanhã') return;

    if (habit.unit !== 'check') {
      openProgress(habit);
      return;
    }

    updateValue(
      habit.id,
      isDone(habit) ? 0 : habit.goal
    );
  }

  function openProgress(habit) {
    if (day === 'Amanhã') return;

    if (habit.unit === 'check') {
      toggleHabit(habit);
      return;
    }

    setProgressId(habit.id);
    setDraftValue(getValue(habit));
    setCustomValue('');
    setModal('progress');
  }

  function changeProgress(amount) {
    setDraftValue(current =>
      Math.max(0, current + amount)
    );
  }

  function addCustomValue() {
    const amount = Number(
      customValue.replace(',', '.')
    );

    if (!Number.isFinite(amount) || amount <= 0) {
      return;
    }

    changeProgress(amount);
    setCustomValue('');
  }

  function saveProgress() {
    if (!activeHabit) return;

    updateValue(activeHabit.id, draftValue);
    setModal(null);
  }

  function openNewHabit() {
    setHabitName('');
    setFrequency('');
    setUnit('check');
    setGoal('1');
    setModal('new');
  }

  function createHabit() {
    if (!validHabit) return;

    const newHabit = {
      id: Date.now().toString(),
      name: habitName.trim(),
      frequency,
      unit,
      goal: unit === 'check' ? 1 : Number(goal),
      icon:
        unit === 'ml'
          ? 'water-outline'
          : unit === 'min'
          ? 'clock-outline'
          : 'check-circle-outline',
      values: {
        Ontem: 0,
        Hoje: 0,
        Amanhã: 0,
      },
    };

    setHabits(current => [...current, newHabit]);
    setModal(null);
  }

  function openEdit(habit) {
    setEditingId(habit.id);
    setHabitName(habit.name);
    setFrequency(habit.frequency);
    setUnit(habit.unit);
    setGoal(String(habit.goal));
    setPage('edit');
  }

  function saveHabit() {
    if (!validHabit) return;

    setHabits(current =>
      current.map(habit => {
        if (habit.id !== editingId) return habit;

        return {
          ...habit,
          name: habitName.trim(),
          frequency,
          unit,
          goal: unit === 'check' ? 1 : Number(goal),
          values:
            habit.unit === unit
              ? habit.values
              : {
                  Ontem: 0,
                  Hoje: 0,
                  Amanhã: 0,
                },
          icon:
            habit.unit === unit
              ? habit.icon
              : unit === 'ml'
              ? 'water-outline'
              : unit === 'min'
              ? 'clock-outline'
              : 'check-circle-outline',
        };
      })
    );

    setPage('home');
  }

  function deleteHabit() {
    setHabits(current =>
      current.filter(habit => habit.id !== editingId)
    );

    setModal(null);
    setPage('home');
  }

  function renderBar(percent, light = false) {
    return (
      <View
        style={[
          styles.track,
          light && styles.lightTrack,
        ]}
      >
        <View
          style={[
            styles.fill,
            light && { backgroundColor: C.white },
            {
              width: `${Math.max(
                0,
                Math.min(percent, 100)
              )}%`,
            },
          ]}
        />
      </View>
    );
  }

  function renderFrequency() {
    return (
      <View style={styles.optionsRow}>
        {['Manhã', 'Tarde', 'Noite'].map(item => (
          <TouchableOpacity
            key={item}
            style={[
              styles.option,
              frequency === item && styles.selected,
            ]}
            onPress={() => setFrequency(item)}
          >
            <Text
              style={[
                styles.optionText,
                frequency === item &&
                  styles.selectedText,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  function renderUnits() {
    const options = [
      { value: 'check', label: 'Checklist' },
      { value: 'ml', label: 'ml' },
      { value: 'min', label: 'Minutos' },
      { value: 'un', label: 'Qtd.' },
    ];

    return (
      <View style={styles.optionsRow}>
        {options.map(item => (
          <TouchableOpacity
            key={item.value}
            style={[
              styles.option,
              unit === item.value && styles.selected,
            ]}
            onPress={() => {
              setUnit(item.value);
              setGoal(
                item.value === 'min' ? '10' : '1'
              );
            }}
          >
            <Text
              style={[
                styles.optionText,
                unit === item.value &&
                  styles.selectedText,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  function renderHabitFields() {
    return (
      <>
        <Text style={styles.label}>
          Nome do hábito
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Ex: Beber água, Meditação..."
          placeholderTextColor="#95A1AD"
          value={habitName}
          onChangeText={setHabitName}
        />

        <Text style={styles.label}>
          Frequência
        </Text>

        {renderFrequency()}

        <Text style={[styles.label, { marginTop: 20 }]}>
          Tipo de acompanhamento
        </Text>

        {renderUnits()}

        {unit !== 'check' && (
          <>
            <Text
              style={[
                styles.label,
                { marginTop: 20 },
              ]}
            >
              Meta diária ({unit})
            </Text>

            <TextInput
              style={styles.input}
              value={goal}
              onChangeText={setGoal}
              keyboardType="numeric"
              placeholder="Digite sua meta"
              placeholderTextColor="#95A1AD"
            />
          </>
        )}
      </>
    );
  }

  function renderPrimary(text, action, disabled = false) {
    return (
      <TouchableOpacity
        style={[
          styles.primaryButton,
          disabled && styles.disabledButton,
        ]}
        disabled={disabled}
        onPress={action}
      >
        <Text style={styles.primaryText}>
          {text}
        </Text>
      </TouchableOpacity>
    );
  }

  function renderHabit(habit) {
    const value = getValue(habit);
    const done = day !== 'Amanhã' && isDone(habit);

    const percentage = Math.min(
      value / habit.goal * 100,
      100
    );

    const quantitative = habit.unit !== 'check';

    return (
      <View
        key={habit.id}
        style={[
          styles.habitCard,
          done && styles.habitCompleted,
        ]}
      >
        <TouchableOpacity
          style={styles.habitMain}
          onPress={() => openProgress(habit)}
          disabled={day === 'Amanhã'}
        >
          <View
            style={[
              styles.habitIcon,
              done && styles.habitIconCompleted,
            ]}
          >
            <MaterialCommunityIcons
              name={habit.icon}
              size={23}
              color={done ? C.green : C.gray}
            />
          </View>

          <View style={styles.habitInfo}>
            <Text
              style={[
                styles.habitName,
                done && { color: C.green },
              ]}
            >
              {habit.name}
            </Text>

            <Text style={styles.habitDescription}>
              {quantitative
                ? `${value} / ${habit.goal} ${habit.unit}`
                : habit.frequency}
            </Text>

            {quantitative && day !== 'Amanhã' && (
              <View style={styles.smallTrack}>
                <View
                  style={[
                    styles.smallFill,
                    { width: `${percentage}%` },
                  ]}
                />
              </View>
            )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.editArrow}
          onPress={() => openEdit(habit)}
        >
          <Feather
            name="chevron-right"
            size={18}
            color={C.gray}
          />
        </TouchableOpacity>

        <TouchableOpacity
          disabled={day === 'Amanhã'}
          onPress={() => toggleHabit(habit)}
          style={[
            styles.checkButton,
            done && styles.checkCompleted,
            day === 'Amanhã' &&
              styles.checkDisabled,
          ]}
        >
          {done ? (
            <Feather
              name="check"
              size={17}
              color={C.white}
            />
          ) : quantitative && day !== 'Amanhã' ? (
            <Feather
              name="plus"
              size={15}
              color={C.green}
            />
          ) : null}
        </TouchableOpacity>
      </View>
    );
  }

  function renderHome() {
    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.date}>
              {date}
            </Text>

            <Text style={styles.greeting}>
              Olá, {userName} 👋
            </Text>
          </View>

          <TouchableOpacity
            style={styles.avatar}
            onPress={() => setModal('profile')}
          >
            <Text style={styles.avatarText}>
              {String(userName)
                .charAt(0)
                .toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.progressCard,
            day === 'Amanhã' &&
              styles.progressDisabled,
          ]}
        >
          <View style={styles.progressHeader}>
            <Text
              style={[
                styles.progressLabel,
                day === 'Amanhã' &&
                  { color: C.gray },
              ]}
            >
              {day === 'Amanhã'
                ? 'Disponível amanhã'
                : 'Progresso do dia'}
            </Text>

            <Text
              style={[
                styles.progressCount,
                day === 'Amanhã' &&
                  { color: C.gray },
              ]}
            >
              {day === 'Amanhã'
                ? '—'
                : `${completedCount}/${habits.length} hábitos`}
            </Text>
          </View>

          {day === 'Amanhã'
            ? renderBar(0)
            : renderBar(totalProgress, true)}
        </View>

        <View style={styles.daySelector}>
          {['Ontem', 'Hoje', 'Amanhã'].map(item => (
            <TouchableOpacity
              key={item}
              style={[
                styles.dayButton,
                day === item && styles.selected,
              ]}
              onPress={() => setDay(item)}
            >
              <Text
                style={[
                  styles.optionText,
                  day === item &&
                    styles.selectedText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Hábitos de {day.toLowerCase()}
          </Text>

          <Text style={styles.total}>
            {habits.length} total
          </Text>
        </View>

        {habits.map(renderHabit)}

        {habits.length === 0 && (
          <View style={styles.empty}>
            <Feather
              name="check-circle"
              size={42}
              color={C.gray}
            />

            <Text style={styles.total}>
              Nenhum hábito cadastrado.
            </Text>

            <Text style={styles.total}>
              Clique no + para começar.
            </Text>
          </View>
        )}
      </ScrollView>
    );
  }

  function renderStats() {
    const today = getCompleted('Hoje');
    const yesterday = getCompleted('Ontem');

    const percentage = habits.length
      ? Math.round(today / habits.length * 100)
      : 0;

    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.editTitle}>
          Estatísticas
        </Text>

        <Text style={styles.subtitle}>
          Acompanhe sua evolução
        </Text>

        <View style={styles.statsMain}>
          <Feather
            name="trending-up"
            size={28}
            color={C.white}
          />

          <Text style={styles.statsPercentage}>
            {percentage}%
          </Text>

          <Text style={styles.progressLabel}>
            Hábitos concluídos hoje
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statsCard}>
            <Text style={styles.statsNumber}>
              {habits.length}
            </Text>

            <Text style={styles.total}>
              Hábitos
            </Text>
          </View>

          <View style={styles.statsCard}>
            <Text style={styles.statsNumber}>
              {today}
            </Text>

            <Text style={styles.total}>
              Concluídos hoje
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          Desempenho diário
        </Text>

        {[
          { label: 'Ontem', value: yesterday },
          { label: 'Hoje', value: today },
        ].map(item => (
          <View
            key={item.label}
            style={styles.statsDay}
          >
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {item.label}
              </Text>

              <Text style={styles.total}>
                {item.value}/{habits.length}
              </Text>
            </View>

            {renderBar(
              habits.length
                ? item.value / habits.length * 100
                : 0
            )}
          </View>
        ))}

        <Text
          style={[
            styles.sectionTitle,
            { marginTop: 24, marginBottom: 12 },
          ]}
        >
          Progresso dos hábitos
        </Text>

        {habits.map(habit => (
          <View
            key={habit.id}
            style={styles.statsDay}
          >
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {habit.name}
              </Text>

              <Text style={styles.total}>
                {habit.unit === 'check'
                  ? isDone(habit, 'Hoje')
                    ? 'Concluído'
                    : 'Pendente'
                  : `${getValue(habit, 'Hoje')} / ${habit.goal} ${habit.unit}`}
              </Text>
            </View>

            {renderBar(
              getValue(habit, 'Hoje') /
                habit.goal * 100
            )}
          </View>
        ))}
      </ScrollView>
    );
  }

  function renderEdit() {
    return (
      <View style={styles.editScreen}>
        <ScrollView
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setPage('home')}
          >
            <Feather
              name="arrow-left"
              size={20}
              color={C.gray}
            />

            <Text style={styles.backText}>
              Voltar
            </Text>
          </TouchableOpacity>

          <Text style={styles.editTitle}>
            Editar hábito
          </Text>

          {renderHabitFields()}
        </ScrollView>

        <View style={{ paddingTop: 16 }}>
          {renderPrimary(
            'Salvar alterações',
            saveHabit,
            !validHabit
          )}

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => setModal('delete')}
          >
            <Feather
              name="trash-2"
              size={17}
              color={C.red}
            />

            <Text style={styles.deleteText}>
              Excluir hábito
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  function renderProgressModal() {
    if (!activeHabit) return null;

    const steps =
      activeHabit.unit === 'ml'
        ? [100, 200, 250]
        : activeHabit.unit === 'min'
        ? [1, 5, 10]
        : [1, 2, 5];

    const percentage = Math.min(
      draftValue / activeHabit.goal * 100,
      100
    );

    return (
      <>
        <View style={styles.progressHabitHeader}>
          <View style={styles.progressHabitIcon}>
            <MaterialCommunityIcons
              name={activeHabit.icon}
              size={28}
              color={C.green}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.habitName}>
              {activeHabit.name}
            </Text>

            <Text style={styles.total}>
              Registro de {day.toLowerCase()}
            </Text>
          </View>
        </View>

        <View style={styles.amountCard}>
          <Text style={styles.total}>
            Progresso registrado
          </Text>

          <View style={styles.amountRow}>
            <Text style={styles.amountNumber}>
              {draftValue}
            </Text>

            <Text style={styles.amountUnit}>
              / {activeHabit.goal} {activeHabit.unit}
            </Text>
          </View>

          {renderBar(percentage)}

          <Text style={styles.percentageText}>
            {Math.round(percentage)}% da meta
          </Text>

          {draftValue >= activeHabit.goal && (
            <View style={styles.goalMessage}>
              <Feather
                name="check-circle"
                size={17}
                color={C.green}
              />

              <Text style={styles.goalText}>
                Meta concluída!
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.label}>
          Adicionar progresso
        </Text>

        <View style={styles.optionsRow}>
          {steps.map(amount => (
            <TouchableOpacity
              key={amount}
              style={styles.quickButton}
              onPress={() => changeProgress(amount)}
            >
              <Text style={styles.quickText}>
                +{amount} {activeHabit.unit}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.minusButton}
          onPress={() => changeProgress(-steps[0])}
        >
          <Feather
            name="minus"
            size={16}
            color={C.gray}
          />

          <Text style={styles.backText}>
            Remover {steps[0]} {activeHabit.unit}
          </Text>
        </TouchableOpacity>

        <Text
          style={[
            styles.label,
            { marginTop: 16 },
          ]}
        >
          Quantidade personalizada
        </Text>

        <View style={styles.customRow}>
          <TextInput
            style={[
              styles.input,
              {
                flex: 1,
                marginBottom: 0,
              },
            ]}
            value={customValue}
            onChangeText={setCustomValue}
            keyboardType="numeric"
            placeholder={`Digite em ${activeHabit.unit}`}
            placeholderTextColor="#95A1AD"
          />

          <TouchableOpacity
            style={styles.customAdd}
            onPress={addCustomValue}
          >
            <Feather
              name="plus"
              size={22}
              color={C.white}
            />
          </TouchableOpacity>
        </View>

        <View style={{ marginTop: 22 }}>
          {renderPrimary(
            'Salvar progresso',
            saveProgress
          )}
        </View>
      </>
    );
  }

  function renderModal() {
    if (!modal) return null;

    const titles = {
      new: 'Novo hábito',
      progress: 'Registrar progresso',
      profile: 'Meu perfil',
      delete: 'Excluir hábito?',
    };

    return (
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.overlayBackground}
          activeOpacity={1}
          onPress={() => setModal(null)}
        />

        <View style={styles.bottomSheet}>
          <View style={styles.sheetHandle} />

          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>
              {titles[modal]}
            </Text>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModal(null)}
            >
              <Feather
                name="x"
                size={18}
                color={C.gray}
              />
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={{ flexShrink: 1 }}
          >
            {modal === 'new' && (
              <>
                {renderHabitFields()}

                <View style={{ marginTop: 20 }}>
                  {renderPrimary(
                    'Criar hábito',
                    createHabit,
                    !validHabit
                  )}
                </View>
              </>
            )}

            {modal === 'progress' &&
              renderProgressModal()}

            {modal === 'profile' && (
              <>
                <View style={styles.profileInfo}>
                  <View style={styles.largeAvatar}>
                    <Text style={styles.largeAvatarText}>
                      {String(userName)
                        .charAt(0)
                        .toUpperCase()}
                    </Text>
                  </View>

                  <Text style={styles.editTitle}>
                    {userName}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => {
                    setModal(null);
                    if (onLogout) onLogout();
                  }}
                >
                  <Feather
                    name="log-out"
                    size={18}
                    color={C.red}
                  />

                  <Text style={styles.deleteText}>
                    Sair da conta
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {modal === 'delete' && (
              <>
                <Text style={styles.confirmText}>
                  Deseja realmente excluir este hábito?
                </Text>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={deleteHabit}
                >
                  <Text style={styles.deleteText}>
                    Confirmar exclusão
                  </Text>
                </TouchableOpacity>

                <View style={{ marginTop: 12 }}>
                  {renderPrimary(
                    'Cancelar',
                    () => setModal(null)
                  )}
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </View>
    );
  }

  function renderNavigation() {
    return (
      <View style={styles.bottomNavigation}>
        {[
          {
            value: 'home',
            label: 'Início',
            icon: 'home',
          },
          {
            value: 'stats',
            label: 'Stats',
            icon: 'bar-chart-2',
          },
        ].map(item => (
          <TouchableOpacity
            key={item.value}
            style={styles.navItem}
            onPress={() => setPage(item.value)}
          >
            <View
              style={[
                styles.navIcon,
                page === item.value &&
                  styles.navIconActive,
              ]}
            >
              <Feather
                name={item.icon}
                size={21}
                color={
                  page === item.value
                    ? C.white
                    : C.gray
                }
              />
            </View>

            <Text
              style={[
                styles.navText,
                page === item.value &&
                  { color: C.green },
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {page === 'edit' ? (
        renderEdit()
      ) : (
        <>
          {page === 'home'
            ? renderHome()
            : renderStats()}

          {page === 'home' && (
            <TouchableOpacity
              style={styles.addButton}
              onPress={openNewHabit}
            >
              <Feather
                name="plus"
                size={29}
                color={C.white}
              />
            </TouchableOpacity>
          )}

          {renderNavigation()}
        </>
      )}

      {renderModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    minHeight: 0,
    backgroundColor: C.background,
    position: 'relative',
  },

  scroll: {
    flex: 1,
    width: '100%',
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 4,
    paddingBottom: 90,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  date: {
    fontSize: 12,
    color: C.gray,
    textTransform: 'capitalize',
    marginBottom: 4,
  },

  greeting: {
    fontSize: 21,
    fontWeight: '800',
    color: C.text,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.green,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.green,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },

  avatarText: {
    color: C.white,
    fontWeight: '800',
    fontSize: 15,
  },

  progressCard: {
    backgroundColor: C.green,
    borderRadius: 17,
    padding: 16,
    marginBottom: 16,
    shadowColor: C.green,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },

  progressDisabled: {
    backgroundColor: '#EDF2EF',
    shadowOpacity: 0,
    elevation: 0,
  },

  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },

  progressLabel: {
    color: '#E5F7EC',
    fontSize: 12,
    fontWeight: '600',
  },

  progressCount: {
    color: C.white,
    fontSize: 15,
    fontWeight: '800',
  },

  track: {
    height: 8,
    backgroundColor: '#D1E8DA',
    borderRadius: 5,
    overflow: 'hidden',
  },

  lightTrack: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },

  fill: {
    height: '100%',
    backgroundColor: C.green,
    borderRadius: 5,
  },

  daySelector: {
    flexDirection: 'row',
    padding: 4,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 18,
    marginBottom: 18,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },

  dayButton: {
    flex: 1,
    height: 32,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selected: {
    backgroundColor: C.green,
    borderColor: C.green,
  },

  selectedText: {
    color: C.white,
    fontWeight: '800',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  sectionTitle: {
    color: C.text,
    fontSize: 14,
    fontWeight: '700',
  },

  total: {
    color: C.gray,
    fontSize: 12,
  },

  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    minHeight: 78,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 17,
    marginBottom: 12,
  },

  habitCompleted: {
    backgroundColor: C.lightGreen,
    borderColor: C.lightGreen,
  },

  habitMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },

  habitIcon: {
    width: 44,
    height: 44,
    borderRadius: 17,
    backgroundColor: '#EDF2EF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },

  habitIconCompleted: {
    backgroundColor: C.iconGreen,
  },

  habitInfo: {
    flex: 1,
    marginRight: 8,
  },

  habitName: {
    fontSize: 14,
    fontWeight: '700',
    color: C.text,
    marginBottom: 4,
  },

  habitDescription: {
    color: C.gray,
    fontSize: 12,
  },

  smallTrack: {
    height: 4,
    width: '100%',
    maxWidth: 164,
    borderRadius: 3,
    backgroundColor: '#BDE6CD',
    marginTop: 7,
    overflow: 'hidden',
  },

  smallFill: {
    height: '100%',
    backgroundColor: C.green,
    borderRadius: 3,
  },

  editArrow: {
    padding: 6,
  },

  checkButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: C.border,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },

  checkCompleted: {
    backgroundColor: C.green,
    borderColor: C.green,
  },

  checkDisabled: {
    backgroundColor: '#EDF2EF',
  },

  addButton: {
    position: 'absolute',
    bottom: 96,
    left: '50%',
    marginLeft: -28,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: C.green,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
    shadowColor: C.green,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },

  bottomNavigation: {
    height: 96,
    flexDirection: 'row',
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 12,
    paddingBottom: 20,
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navIcon: {
    width: 40,
    height: 40,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navIconActive: {
    backgroundColor: C.green,
  },

  navText: {
    color: C.gray,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 5,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 100,
  },

  overlayBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.38)',
  },

  bottomSheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
    maxHeight: '96%',
  },

  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 3,
    backgroundColor: C.border,
    alignSelf: 'center',
    marginBottom: 20,
  },

  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },

  sheetTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: C.text,
  },

  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EDF2EF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    color: C.text,
    marginBottom: 8,
  },

  input: {
    height: 50,
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.background,
    paddingHorizontal: 16,
    fontSize: 14,
    color: C.text,
    marginBottom: 20,
    outlineStyle: 'none',
  },

  optionsRow: {
    flexDirection: 'row',
    gap: 8,
  },

  option: {
    flex: 1,
    height: 38,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  optionText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.gray,
  },

  primaryButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: C.green,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.green,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },

  primaryText: {
    fontSize: 16,
    fontWeight: '800',
    color: C.white,
  },

  disabledButton: {
    backgroundColor: C.disabled,
  },

  editScreen: {
    flex: 1,
    backgroundColor: C.background,
    paddingHorizontal: 24,
    paddingTop: 4,
    paddingBottom: 32,
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 32,
  },

  backText: {
    color: C.gray,
    fontSize: 14,
  },

  editTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: C.text,
    marginBottom: 28,
  },

  deleteButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: '#FFF0F0',
    borderWidth: 1,
    borderColor: '#FFC4C4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 12,
  },

  deleteText: {
    color: C.red,
    fontSize: 15,
    fontWeight: '600',
  },

  confirmText: {
    color: C.gray,
    fontSize: 14,
    marginBottom: 14,
  },

  empty: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 10,
  },

  subtitle: {
    color: C.gray,
    fontSize: 14,
    marginTop: -18,
    marginBottom: 24,
  },

  statsMain: {
    backgroundColor: C.green,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 18,
  },

  statsPercentage: {
    fontSize: 44,
    fontWeight: '800',
    color: C.white,
    marginVertical: 12,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },

  statsCard: {
    flex: 1,
    backgroundColor: C.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: C.border,
    padding: 20,
    alignItems: 'center',
  },

  statsNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: C.green,
    marginBottom: 8,
  },

  statsDay: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
  },

  progressHabitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },

  progressHabitIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: C.iconGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },

  amountCard: {
    backgroundColor: C.lightGreen,
    borderRadius: 18,
    padding: 18,
    marginBottom: 22,
  },

  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 12,
  },

  amountNumber: {
    color: C.green,
    fontSize: 34,
    fontWeight: '800',
  },

  amountUnit: {
    color: C.gray,
    fontSize: 15,
  },

  percentageText: {
    color: C.green,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 10,
  },

  goalMessage: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },

  goalText: {
    color: C.green,
    fontSize: 13,
    fontWeight: '700',
  },

  quickButton: {
    flex: 1,
    height: 46,
    backgroundColor: C.lightGreen,
    borderWidth: 1,
    borderColor: C.iconGreen,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  quickText: {
    color: C.green,
    fontSize: 13,
    fontWeight: '700',
  },

  minusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 42,
    marginTop: 8,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
  },

  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  customAdd: {
    width: 50,
    height: 50,
    backgroundColor: C.green,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileInfo: {
    alignItems: 'center',
    paddingVertical: 10,
  },

  largeAvatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: C.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  largeAvatarText: {
    color: C.white,
    fontSize: 30,
    fontWeight: '800',
  },
});
