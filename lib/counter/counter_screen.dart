import 'package:flutter/material.dart';
import 'package:sdlc_toy/counter/counter_controller.dart';
import 'package:sdlc_toy/ux_keys.dart';

class CounterScreen extends StatefulWidget {
  const CounterScreen({super.key, this.initialValue = 0});

  final int initialValue;

  @override
  State<CounterScreen> createState() => _CounterScreenState();
}

class _CounterScreenState extends State<CounterScreen> {
  late final CounterController _controller;

  @override
  void initState() {
    super.initState();
    _controller = CounterController(initialValue: widget.initialValue);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: Theme.of(context).colorScheme.inversePrimary,
        title: const Text('Flutter Demo Home Page'),
      ),
      body: Center(
        child: Column(
          mainAxisAlignment: .center,
          children: [
            const Text('You have pushed the button this many times:'),
            ValueListenableBuilder<int>(
              valueListenable: _controller,
              builder: (context, value, _) => Text(
                '$value',
                key: toy01CounterValue,
                style: Theme.of(context).textTheme.headlineMedium,
              ),
            ),
            IconButton(
              key: toy01DecrementButton,
              onPressed: _controller.decrement,
              tooltip: 'Decrement',
              icon: const Icon(Icons.remove),
            ),
            TextButton(
              key: toy01ResetButton,
              onPressed: _controller.reset,
              child: const Text('되돌리기'),
            ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(
        key: toy01IncrementButton,
        onPressed: _controller.increment,
        tooltip: 'Increment',
        child: const Icon(Icons.add),
      ),
    );
  }
}
