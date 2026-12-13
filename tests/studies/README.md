# Canter support on stadium approaches

Run these from the project root after installing dependencies.

    npx --no-install tsx tests/studies/stadium.ts
    npx --no-install tsx tests/studies/stadium.ts --extra
    npx --no-install tsx tests/studies/pace.ts

The first two tests cover 513 attempts and 3,736 jumps. Both compare revision 13 and revision 14 on identical inputs. The third changes the distance over which the rider varies the pace. It requires the same hind foot to remain in contact across the launch boundary. It also measures drift, vertical separation, swing and repeat contacts.

See [the complete measurements](../../docs/stance.md). The original 0.9.29 trial is preserved at commit b1043be. The shipped revision adjusts the hind swing without changing the cadence planner.
