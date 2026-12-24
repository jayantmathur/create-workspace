import { useLiveQuery } from "@tanstack/react-db";
import { collection as COUNTERS } from "#/lib/db/collections/counter";
import { useCollection } from "#/lib/db/hooks/use-collection";
import { Button } from "#/components/ui/button";

const SAMPLE_COUNTER_NAME = "clicker";

export function CountersList() {
  const counterCollection = useCollection(COUNTERS);

  const { data: counters } = useLiveQuery((query) =>
    query.from({ counter: counterCollection }),
  );

  const counter = counters.find((item) => item.name === SAMPLE_COUNTER_NAME);

  function updateCounter(value: number) {
    if (counter) {
      counterCollection.update(counter.id, (draft) => {
        draft.value = value;
      });
    } else {
      counterCollection.insert({
        id: crypto.randomUUID(),
        name: SAMPLE_COUNTER_NAME,
        value: 0,
      });
    }
  }

  return (
    <section>
      <h2 className="text-2xl font-semibold w-96">Counters</h2>
      {!counters ? (
        <p className="text-muted-foreground py-4">
          No counters in the database yet.
        </p>
      ) : (
        <ul className="py-4">
          {counters.map((counter) => {
            const { id, name, value } = counter;
            return (
              <li key={`counter-${id}:${name}`} className="">
                {name} (@ {value})
              </li>
            );
          })}
        </ul>
      )}

      <Button
        onPointerDown={() => counter && updateCounter(counter?.value + 1)}
      >
        Increment ({SAMPLE_COUNTER_NAME})
      </Button>
      <Button
        onPointerDown={() => counter && updateCounter(counter?.value - 1)}
      >
        Decrement ({SAMPLE_COUNTER_NAME})
      </Button>
    </section>
  );
}

/*

Sample route code. Provider can also wrap around _root

```tsx

* import { DbQueryProvider } from "#/components/db/query-provider";
import { CountersList } from "#/components/db/counters-list";

function Home() {
  return (
*    <DbQueryProvider>
       <CountersList/>
*    </DbQueryProvider>
  );
}

```

*/
