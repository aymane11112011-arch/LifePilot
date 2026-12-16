
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';

import {
  TrendingUp,
  CheckCircle,
  Wallet,
  Target
} from 'lucide-react';

export default function Statistics({ tasks, habits, expenses, goals }) {
  const completedTasks = tasks.filter(task => task.done).length;
  const remainingTasks = tasks.length - completedTasks;

  const completedHabits = habits.filter(habit => habit.done).length;

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  const completedGoals = goals.filter(goal => goal.done).length;

  const taskData = [
    { name: 'Terminées', value: completedTasks },
    { name: 'Restantes', value: remainingTasks }
  ];

  const habitData = [
    { name: 'Validées', value: completedHabits },
    { name: 'Restantes', value: habits.length - completedHabits }
  ];

  const expenseCategories = expenses.reduce((result, expense) => {
    const category = expense.category || 'Autres';

    result[category] = (result[category] || 0) +
      Number(expense.amount || 0);

    return result;
  }, {});

  const expenseData = Object.entries(expenseCategories).map(
    ([name, amount]) => ({
      name,
      amount
    })
  );

  const COLORS = ['#8b6cf6', '#e9e5f2'];

  const productivity = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  return (
    <div className="statistics-page">

      <section className="welcome">
        <div>
          <span className="eyebrow">TES PERFORMANCES</span>
          <h1>Analyse ta progression.</h1>
          <p>Découvre tes résultats et suis tes progrès.</p>
        </div>

        <TrendingUp size={55} />
      </section>

      <section className="stats">

        <div className="panel statistic-card">
          <CheckCircle color="#8b6cf6" size={27} />
          <p>Tâches terminées</p>
          <h2>{completedTasks}/{tasks.length}</h2>
        </div>

        <div className="panel statistic-card">
          <Wallet color="#f59e0b" size={27} />
          <p>Dépenses totales</p>
          <h2>{totalExpenses.toFixed(2)} €</h2>
        </div>

        <div className="panel statistic-card">
          <Target color="#22a06b" size={27} />
          <p>Objectifs atteints</p>
          <h2>{completedGoals}/{goals.length}</h2>
        </div>

        <div className="panel statistic-card">
          <TrendingUp color="#3b82f6" size={27} />
          <p>Productivité</p>
          <h2>{productivity}%</h2>
        </div>

      </section>

      <section className="statistics-grid">

        <div className="panel chart-panel">
          <h3>Progression des tâches</h3>

          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={taskData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={85}
                label
              >
                {taskData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="panel chart-panel">
          <h3>Progression des habitudes</h3>

          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={habitData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={85}
                label
              >
                {habitData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="panel chart-panel expense-chart">
          <h3>Dépenses par catégorie</h3>

          {expenseData.length === 0 ? (
            <p>Aucune dépense enregistrée pour le moment.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={expenseData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />

                <Bar
                  dataKey="amount"
                  name="Dépenses (€)"
                  fill="#8b6cf6"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

      </section>

    </div>
  );
}
