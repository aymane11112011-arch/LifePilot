import { useMemo, useState } from 'react';
import { Download, Plus, Trash2, Wallet } from 'lucide-react';
import EntryDialog from './EntryDialog.jsx';
import { formatDate, parseStoredDate, toDateKey } from '../src/dateUtils.js';
import { formatCount } from '../src/textUtils.js';

const categories = [
  'Logement',
  'Alimentation',
  'Transport',
  'Santé',
  'Loisirs',
  'Autres'
];

function csvCell(value) {
  const text = String(value ?? '');
  const safeText = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

export default function Budget({
  expenses,
  setExpenses,
  monthlyLimit,
  setMonthlyLimit
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [limitInput, setLimitInput] = useState(() =>
    monthlyLimit ? String(monthlyLimit) : ''
  );
  const today = toDateKey();
  const currentMonth = today.slice(0, 7);

  const monthExpenses = useMemo(() =>
    expenses.filter(expense =>
      parseStoredDate(expense.date)?.startsWith(currentMonth)
    ),
  [expenses, currentMonth]);

  const total = monthExpenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );
  const remaining = Math.max(monthlyLimit - total, 0);
  const usagePercent = monthlyLimit
    ? Math.min((total / monthlyLimit) * 100, 100)
    : 0;

  const addExpense = values => {
    const title = values.title.trim();
    const amount = Number(values.amount);
    if (!title || !Number.isFinite(amount) || amount <= 0) return;

    setExpenses(current => [
      {
        id: Date.now(),
        title,
        amount,
        category: values.category,
        date: values.date || today
      },
      ...current
    ]);
  };

  const deleteExpense = id => {
    setExpenses(current => current.filter(expense => expense.id !== id));
  };

  const saveLimit = event => {
    event.preventDefault();
    const value = Number(limitInput);
    if (!Number.isFinite(value) || value <= 0) {
      setMonthlyLimit(0);
      setLimitInput('');
      return;
    }

    setMonthlyLimit(value);
  };

  const exportCsv = () => {
    const rows = [
      ['Date', 'Dépense', 'Catégorie', 'Montant (€)'],
      ...expenses.map(expense => [
        parseStoredDate(expense.date) || expense.date || '',
        expense.title,
        expense.category || 'Autres',
        Number(expense.amount || 0).toFixed(2)
      ])
    ];
    const csv = `\uFEFF${rows.map(row => row.map(csvCell).join(';')).join('\r\n')}`;
    const url = URL.createObjectURL(new Blob([csv], {
      type: 'text/csv;charset=utf-8'
    }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `lifepilot-depenses-${currentMonth}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section className="panel budget-page">
      <div className="panel-heading">
        <div>
          <h3>Mon budget</h3>
          <p>Garde une vision claire de tes dépenses du mois.</p>
        </div>
        <div className="heading-actions">
          <button className="secondary-btn" onClick={exportCsv} disabled={!expenses.length}>
            <Download size={16} /> Exporter
          </button>
          <button className="small-btn" onClick={() => setDialogOpen(true)}>
            <Plus size={16} /> Ajouter
          </button>
        </div>
      </div>

      <div className="budget-overview">
        <article className="budget-total">
          <span>Dépensé ce mois-ci</span>
          <strong>{total.toFixed(2)} €</strong>
          <small>{formatCount(monthExpenses.length, 'opération', 'opérations')}</small>
        </article>
        <article className="budget-total budget-remaining">
          <span>{monthlyLimit ? 'Il te reste' : 'Budget mensuel'}</span>
          <strong>{monthlyLimit ? `${remaining.toFixed(2)} €` : 'À définir'}</strong>
          <small>{monthlyLimit ? `sur ${monthlyLimit.toFixed(2)} €` : 'Fixe une limite pour suivre ton rythme.'}</small>
        </article>
      </div>

      <form className="budget-limit-form" onSubmit={saveLimit}>
        <label htmlFor="monthly-limit">Mon plafond mensuel</label>
        <div>
          <input
            id="monthly-limit"
            type="number"
            min="0"
            step="0.01"
            value={limitInput}
            onChange={event => setLimitInput(event.target.value)}
            placeholder="Ex. 1200"
          />
          <span>€</span>
          <button className="secondary-btn" type="submit">
            Enregistrer
          </button>
        </div>
      </form>

      {monthlyLimit > 0 && (
        <div
          className="budget-progress"
          role="progressbar"
          aria-label="Budget mensuel utilisé"
          aria-valuenow={Math.round(usagePercent)}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            className={usagePercent >= 90 ? 'warning' : ''}
            style={{ width: `${usagePercent}%` }}
          />
          <span>{usagePercent.toFixed(0)} % utilisé</span>
        </div>
      )}

      <div className="expense-list-heading">
        <h4>Dépenses de {new Date().toLocaleDateString('fr-FR', { month: 'long' })}</h4>
        {monthlyLimit > 0 && total > monthlyLimit && (
          <span className="budget-warning">Plafond dépassé de {(total - monthlyLimit).toFixed(2)} €</span>
        )}
      </div>

      {monthExpenses.map(expense => (
        <div className="list-row" key={expense.id}>
          <div className="list-icon orange">
            <Wallet size={19} />
          </div>
          <div className="list-info">
            <strong>{expense.title}</strong>
            <small>
              {expense.category || 'Autres'}
              {parseStoredDate(expense.date) && ` · ${formatDate(parseStoredDate(expense.date), {
                day: 'numeric',
                month: 'long'
              })}`}
            </small>
          </div>
          <strong className="amount">−{Number(expense.amount || 0).toFixed(2)} €</strong>
          <button
            className="delete-btn"
            onClick={() => deleteExpense(expense.id)}
            aria-label={`Supprimer la dépense : ${expense.title}`}
          >
            <Trash2 size={17} />
          </button>
        </div>
      ))}

      {monthExpenses.length === 0 && (
        <p className="empty">Aucune dépense ce mois-ci. Ajoute ta première opération pour commencer le suivi.</p>
      )}

      {dialogOpen && (
        <EntryDialog
          title="Ajouter une dépense"
          description="Note tes achats pour garder le contrôle du mois."
          fields={[
            {
              name: 'title',
              label: 'Nom de la dépense',
              placeholder: 'Ex. Courses',
              required: true,
              maxLength: 80
            },
            {
              name: 'amount',
              label: 'Montant en euros',
              type: 'number',
              min: '0.01',
              step: '0.01',
              required: true
            },
            {
              name: 'category',
              label: 'Catégorie',
              type: 'select',
              defaultValue: 'Alimentation',
              options: categories.map(category => ({
                value: category,
                label: category
              }))
            },
            {
              name: 'date',
              label: 'Date',
              type: 'date',
              defaultValue: today,
              required: true
            }
          ]}
          submitLabel="Ajouter la dépense"
          onSubmit={addExpense}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </section>
  );
}
