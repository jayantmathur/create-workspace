import { useMutations as useCounterMutations } from "#/lib/db/serverfns/counter";
import { Button } from "#/components/ui/button";

const SAMPLE_COUNTER_NAME = "clicker";

export function CountersList() {
  const { data: counters, update: incrementCounter } = useCounterMutations();

  return (
    <section>
      <h2 className="text-2xl font-semibold w-96">Counters</h2>
      <ul className="py-4">
        {counters.map((counter) => {
          const { id, name, value } = counter;
          return (
            <li key={`counter-${id}:${name}`}>
              {name} (@ {value})
            </li>
          );
        })}
      </ul>
      <Button
        className="mt-4"
        onPointerUp={() => incrementCounter(SAMPLE_COUNTER_NAME)}
      >
        Increment Counter ({SAMPLE_COUNTER_NAME})
      </Button>
    </section>
  );
}

/*

Sample route code

```tsx

* import { QueryProvider } from "#/components/db/query-provider";
import { CountersList } from "#/components/db/counters-list";

function Home() {
  return (
*    <QueryProvider>
       <CountersList/>
*    </QueryProvider>
  );
}

```

*/
